"""Des milliers de joueurs imaginaires, pour comparer deux regles avant d'en changer une. Sans dependance.

    python atelier/simuler.py                  # 2000 parties par profil et par regle
    python atelier/simuler.py --affaire 3      # une autre affaire que la premiere
    python atelier/simuler.py --parties 500
    python atelier/simuler.py --brume 0.9      # des joueurs brouillons

Un joueur imaginaire ne lit pas les cartes. Il remarque des paires avec plus ou moins d'oeil, les croit
plus ou moins, propose les trois qu'il croit le plus, et doute apres un refus comme le ferait quelqu'un
de logique. Il boit son cafe quand il cale, et il s'arrete quand il en a assez.

Ce qu'il remarque est regle sur les trios de cinq vrais testeurs a l'aveugle (essais.json) : la ligne
« testeurs » et la ligne « avant » doivent se ressembler. Le reste compare des regles entre elles ;
ce n'est pas une prediction du score d'une vraie personne.
"""
import argparse
import json
from collections import Counter
from itertools import combinations, product
from pathlib import Path
from random import Random
from statistics import mean

from verifier import pieces_visibles

ICI = Path(__file__).parent

# oeil : remarquer une bonne paire. brume : une fausse idee par coup d'oeil. doublon : voir que deux paires
# disent la meme chose. patience : les refus de suite avant d'arreter. cafe : les refus de suite avant de boire.
PROFILS = {
    "presse": {"oeil": 0.50, "brume": 0.30, "doublon": 0.45, "patience": 4, "cafe": 9},
    "debutant": {"oeil": 0.45, "brume": 0.30, "doublon": 0.25, "patience": 5, "cafe": 4},
    "minutieux": {"oeil": 0.65, "brume": 0.20, "doublon": 0.60, "patience": 6, "cafe": 4},
    "polars": {"oeil": 0.60, "brume": 0.20, "doublon": 0.50, "patience": 7, "cafe": 4},
    "anglais": {"oeil": 0.55, "brume": 0.20, "doublon": 0.25, "patience": 7, "cafe": 3},
}

# aussi : les autres paires qui se defendent valent leur lien. conseil : une erreur de methode s'explique et ne coute rien.
# justes : le refus a partir duquel on dit combien de fils tiennent (0 : jamais).
REGLES = {
    "avant": {"aussi": False, "conseil": False, "justes": 0},
    "+ aussi": {"aussi": True, "conseil": False, "justes": 0},
    "+ conseils": {"aussi": True, "conseil": True, "justes": 0},
    "+ combien au 2e": {"aussi": True, "conseil": True, "justes": 2},
    "+ combien toujours": {"aussi": True, "conseil": True, "justes": 1},
}


class Affaire:
    def __init__(self, a):
        self.a = a
        self.liens = {l["n"]: l for l in a["liens"]}
        self.juste = {frozenset((l["a"], b)): l["n"] for l in a["liens"] for b in l["b"]}
        self.aussi = {frozenset(p): l["n"] for l in a["liens"] for p in l.get("aussi", [])}
        self.accords = dict.fromkeys(frozenset(p) for p in a.get("accords", []))  # dans l'ordre : la meme graine rend la meme partie
        self._etat = {}

    def etat(self, valides):
        """Les cartes visibles et les liens a portee, une fois ces liens valides."""
        cle = frozenset(valides)
        if cle not in self._etat:
            v = pieces_visibles(self.a, cle)
            self._etat[cle] = sorted(v), {n for p, n in self.juste.items() if n not in cle and p <= v}
        return self._etat[cle]

    def lien(self, paire, regle):
        return self.juste.get(paire) or (self.aussi.get(paire) if regle["aussi"] else None)

    def juger(self, trio, valides, regle):
        """La reponse du jeu : un conseil gratuit, ou combien de fils tiennent. Meme ordre que partie.ts."""
        liens = [self.lien(p, regle) for p in trio]
        for p, n in zip(trio, liens):
            if n in valides:
                return "deja", p
        vrais = [n for n in liens if n]
        if regle["conseil"]:
            if any(p in self.accords for p in trio):
                return "accord", None
            if len(set(vrais)) < len(vrais):
                return "meme_lien", None
        return "verdict", len(set(vrais))


def douter(croit, trio, justes):
    """Ce qu'on croit de chaque fil apres la reponse, en essayant tous les cas. `justes` : None si le jeu ne dit rien."""
    total, vrai = 0.0, [0.0] * len(trio)
    for cas in product((0, 1), repeat=len(trio)):
        if all(cas) or (justes is not None and sum(cas) != justes):
            continue
        poids = 1.0
        for p, c in zip(trio, cas):
            poids *= croit[p] if c else 1 - croit[p]
        total += poids
        vrai = [v + poids * c for v, c in zip(vrai, cas)]
    for p, v in zip(trio, vrai):
        croit[p] = v / total if total else 0.0


def jouer(af, regle, profil, hasard):
    valides, croit, ecartes = set(), {}, set()
    r = Counter(refus=0, gorgees=0, conseils=0)
    r["fils"] = Counter()
    suite = plus_longue = vides = depuis_cafe = 0
    vues = None

    def remarquer(visibles):
        v = set(visibles)
        for paires, chance, fort in ((af.juste, profil["oeil"], (6, 2)), (af.aussi, profil["oeil"] * 0.22, (5, 2.5)), (af.accords, profil["oeil"] * 0.05, (4, 3))):
            for p in paires:
                if p <= v and p not in croit and hasard.random() < chance:
                    croit[p] = hasard.betavariate(*fort)
        if hasard.random() < profil["brume"]:
            croit.setdefault(frozenset(hasard.sample(visibles, 2)), hasard.betavariate(5, 4))

    while True:
        visibles, libres = af.etat(valides)
        if not libres:
            break
        taille = min(3, len(libres))
        # On regarde ses cartes quand il en arrive, et de nouveau quand on cale.
        if visibles != vues:
            remarquer(visibles)
            vues = visibles
        sens = lambda p: af.juste.get(p) or af.aussi.get(p)
        trio = []
        for p in sorted(croit, key=lambda p: croit[p] + hasard.gauss(0, 0.06), reverse=True):
            if len(trio) == taille:
                break
            if p in ecartes or croit[p] < 0.12:
                continue
            # Il voit parfois de lui-meme que ce fil repete un autre fil, ou un lien deja prouve.
            if sens(p) and (sens(p) in valides or any(sens(p) == sens(q) for q in trio)) and hasard.random() < profil["doublon"]:
                continue
            trio.append(p)
        if len(trio) < taille or depuis_cafe >= profil["cafe"]:
            if len(trio) < taille:
                vides += 1
                remarquer(visibles)
            if r["gorgees"] < 3 and (depuis_cafe >= profil["cafe"] or vides % 4 == 0):
                r["gorgees"] += 1
                n = min(libres)
                p = next(p for p, m in af.juste.items() if m == n and p <= set(visibles))
                croit[p] = max(croit.get(p, 0), 0.93)
                ecartes.discard(p)
                depuis_cafe = 0
            elif vides > 12:
                break
            if len(trio) < taille:
                continue
        for p in trio:
            r["fils"]["juste" if p in af.juste else "aussi" if p in af.aussi else "accord" if p in af.accords else "brume"] += 1
        quoi, detail = af.juger(trio, valides, regle)
        if quoi == "deja":
            # On lui montre le fil : il comprend le plus souvent que tout ce qui dit la meme chose est regle.
            r["conseils"] += 1
            ecartes.add(detail)
            ecartes |= {p for p in croit if sens(p) == sens(detail) and hasard.random() < 0.7}
        elif quoi == "accord":
            # On lui dit qu'un des fils relie deux cartes d'accord : il le reconnait presque toujours.
            r["conseils"] += 1
            for p in trio:
                if p in af.accords and hasard.random() < 0.85:
                    ecartes.add(p)
        elif quoi == "meme_lien":
            r["conseils"] += 1
            for p, q in combinations(trio, 2):
                if sens(p) == sens(q) and hasard.random() < 0.85:
                    ecartes.add(q)
        elif detail == taille:
            valides |= {af.lien(p, regle) for p in trio}
            for p in trio:
                croit[p] = 1.0
                ecartes.add(p)
            suite = depuis_cafe = 0
        else:
            r["refus"] += 1
            suite += 1
            depuis_cafe += 1
            plus_longue = max(plus_longue, suite)
            douter(croit, trio, detail if regle["justes"] and suite >= regle["justes"] else None)
            if suite >= profil["patience"]:
                break
        if r["conseils"] > 40:
            break
    return {"liens": len(valides), "refus": r["refus"], "points": max(0, r["refus"] - 1) + r["gorgees"], "conseils": r["conseils"], "suite": plus_longue,
            "fini": len(valides) == len(af.liens), "fils": r["fils"]}


def testeurs(af):
    """Les cinq vraies parties a l'aveugle, jouees avec les regles d'avant, et ce que leurs trios donneraient aujourd'hui."""
    essais = json.loads((ICI / "essais.json").read_text(encoding="utf-8"))
    fils, refus, liens, rejoue = Counter(), [], [], Counter()
    for trios in essais.values():
        valides = set()
        refus.append(sum(not x["tient"] for x in trios))
        for x in trios:
            trio = [frozenset(f.split()) for f in x["fils"]]
            for p in trio:
                fils["juste" if p in af.juste else "aussi" if p in af.aussi else "accord" if p in af.accords else "brume"] += 1
            if not x["tient"]:
                quoi, detail = af.juger(trio, valides, REGLES["+ conseils"])
                rejoue["tient" if detail == len(trio) else "refus" if quoi == "verdict" else "conseil"] += 1
            else:
                valides |= {af.lien(p, REGLES["+ aussi"]) for p in trio}
        liens.append(len(valides))
    return {"refus": mean(refus), "liens": mean(liens), "fils": fils, "rejoue": rejoue}


def parts(fils):
    total = sum(fils.values())
    return " ".join(f"{k} {100 * fils[k] / total:.0f} %" for k in ("juste", "aussi", "accord", "brume"))


def main():
    arg = argparse.ArgumentParser()
    arg.add_argument("--parties", type=int, default=2000)
    arg.add_argument("--brume", type=float, help="les fausses idees de tous les profils, de 0 a 1 : 0.9 pour des joueurs brouillons")
    arg.add_argument("--graine", type=int, default=39)
    arg.add_argument("--affaire", type=int, default=1)
    o = arg.parse_args()
    fichier = "the-last-note.json" if o.affaire == 1 else f"{o.affaire}/en.json"
    af = Affaire(json.loads((ICI.parent / "affaire" / fichier).read_text(encoding="utf-8")))

    # Les cinq vrais testeurs n'ont joue que la premiere.
    if o.affaire == 1:
        t = testeurs(af)
        print(f"testeurs : {t['refus']:.1f} refus et {t['liens']:.1f} liens en moyenne. Leurs fils : {parts(t['fils'])}")
        print(f"  leurs {sum(t['rejoue'].values())} refus, rejoues avec les regles d'aujourd'hui : {t['rejoue']['tient']} tient, {t['rejoue']['conseil']} conseils gratuits, {t['rejoue']['refus']} refus")
    print(f"\n{'regle':<20}{'refus':>7}{'points':>8}{'conseils':>10}{'liens':>7}{'tout trouve':>13}{'3 refus de suite':>18}")
    for nom, regle in REGLES.items():
        tout, fils = [], Counter()
        for i, profil in enumerate(PROFILS.values()):
            hasard = Random(o.graine * 1000 + i)
            if o.brume is not None:
                profil = {**profil, "brume": o.brume}
            tout += [jouer(af, regle, profil, hasard) for _ in range(o.parties)]
        for x in tout:
            fils += x["fils"]
        m = lambda k: mean(x[k] for x in tout)
        print(f"{nom:<20}{m('refus'):>7.1f}{m('points'):>8.1f}{m('conseils'):>10.1f}{m('liens'):>7.1f}{100 * m('fini'):>11.0f} %{100 * mean(x['suite'] >= 3 for x in tout):>16.0f} %")
        if nom == "avant":
            print(f"  {'':<18}ses fils : {parts(fils)}")


if __name__ == "__main__":
    main()
