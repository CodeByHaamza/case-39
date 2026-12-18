"""Jouer une affaire dans un terminal, par la meme porte que le navigateur : /api/partie. Sans dependance.

    python atelier/jouer.py trousse DOSSIER        prepare un dossier de testeur, hors du depot
    python DOSSIER/jouer.py nouvelle fr            puis : python DOSSIER/jouer.py aide

Le client ne sait rien de plus que l'ecran : le serveur ne lui donne que ce qui est trouve. Un testeur a qui
l'on donne ce dossier, et pas le depot, joue donc a l'aveugle. Tout ce qu'il fait est note dans parcours.jsonl.
"""
import json
import os
import re
import shutil
import sys
import urllib.error
import urllib.request
from pathlib import Path

ICI = Path(__file__).resolve().parent
PARTIE, PARCOURS = ICI / "partie.json", ICI / "parcours.jsonl"
SERVEUR = os.environ.get("CASE39_URL", "http://localhost:3000")
RAISONS = ("heure", "lieu", "objet")
GENRES = {"indice": "indice", "temoignage": "declaration", "confrontation": "confrontation", "document": "document"}
AIDE = """Les commandes (N est le numero d'une carte) :
  lettre                    la lettre du commissaire et les regles
  etat                      les lieux, les suspects, les fils, le cafe, les penalites
  fouiller LIEU             ex. : fouiller salle
  parler QUI                ses declarations deviennent des cartes, puis la liste des questions
  question QUI NUMERO       poser une question
  fiche QUI                 ce qu'on sait de quelqu'un, la victime comprise
  cartes                    la liste de tes cartes
  lire N [N ...]            lire des cartes ; un document s'enregistre en image, a ouvrir
  fil N N RAISON            tendre un fil entre deux cartes ; raison : heure, lieu ou objet
  retirer NUMERO_DU_FIL     enlever un fil tendu
  proposer                  proposer les fils tendus
  cafe                      boire une gorgee : un indice, et un point de moins
  questions                 les questions de l'accusation
  accuser QUI N N N         le coupable, puis la carte de l'arme, du trucage, du mobile. UNE SEULE FOIS"""


def trousse(dossier):
    dossier = Path(dossier)
    dossier.mkdir(parents=True, exist_ok=True)
    shutil.copy(__file__, dossier / "jouer.py")
    regles = {}
    for f in (ICI.parent / "jeu/src/ecran/textes").glob("??.ts"):
        bloc = re.search(r"\n  regles: \[(.*?)\n  \]", f.read_text(encoding="utf-8"), re.S)
        regles[f.stem] = re.findall(r'"((?:[^"\\]|\\.)*)"', bloc[1])
    (dossier / "regles.json").write_text(json.dumps(regles, ensure_ascii=False), encoding="utf-8")
    print(f"pret : {dossier}")


def poster(url, corps):
    r = urllib.request.Request(SERVEUR + url, json.dumps(corps).encode(), {"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(r, timeout=20) as f:
            return f.read()
    except urllib.error.HTTPError as e:
        sys.exit("impossible : " + json.loads(e.read()).get("erreur", "?"))


class Jeu:
    def __init__(self, langue=None):
        self.p = {"langue": langue, "sauvegarde": None, "numeros": [], "fils": []} if langue else json.loads(PARTIE.read_text(encoding="utf-8"))
        if langue:
            PARCOURS.unlink(missing_ok=True)
        self.jouer()

    def jouer(self, action=None):
        """Joue une action, range la partie, et note le geste."""
        corps = {"langue": self.p["langue"], "sauvegarde": self.p["sauvegarde"], **({"action": action} if action else {})}
        r = json.loads(poster("/api/partie", corps))
        self.vue, self.p["sauvegarde"] = r["vue"], r["sauvegarde"]
        self.p["numeros"] += [c["id"] for c in self.vue["cartes"] if c["id"] not in self.p["numeros"]]
        self.garder()
        if action:
            with PARCOURS.open("a", encoding="utf-8") as f:
                f.write(json.dumps({"action": action, "retour": r.get("retour"), "penalites": self.vue["penalites"]}, ensure_ascii=False) + "\n")
        return r.get("retour")

    def garder(self):
        PARTIE.write_text(json.dumps(self.p, ensure_ascii=False), encoding="utf-8")

    # Les cartes portent un numero, dans l'ordre ou on les trouve. Leur code interne dirait de quel genre elles sont.
    def numero(self, code):
        return self.p["numeros"].index(code) + 1

    def carte(self, n):
        if not n.isdigit() or not 0 < int(n) <= len(self.p["numeros"]):
            sys.exit(f"pas de carte {n}")
        return next(c for c in self.vue["cartes"] if c["id"] == self.p["numeros"][int(n) - 1])

    def nom(self, code):
        return next((x["nom"] for x in self.vue["personnages"] + self.vue["lieux"] if x["id"] == code), code)

    def ligne(self, c):
        d_ou = self.nom(c.get("qui") or c.get("lieu") or "") or "au depart"
        return f"[{self.numero(c['id'])}] {c['titre']} ({GENRES[c['genre']]}, {d_ou})"

    def montrer(self, codes):
        for code in codes:
            c = next(x for x in self.vue["cartes"] if x["id"] == code)
            print("NOUVELLE CARTE", self.ligne(c), "\n   ", c.get("texte", "(un document : lis-le)"))

    def suspect(self, qui):
        s = next((x for x in self.vue["personnages"] if x["id"] == qui), None)
        return s or sys.exit("qui ? " + ", ".join(x["id"] for x in self.vue["personnages"]))

    def lettre(self):
        b = self.vue["briefing"]
        print(b["entete"], *b["texte"], b["signature"], "", "COMMENT ON JOUE", sep="\n")
        for r in json.loads((ICI / "regles.json").read_text(encoding="utf-8"))[self.p["langue"]]:
            print(" -", r)

    def etat(self):
        v = self.vue
        print("LIEUX")
        for x in v["lieux"]:
            print(f"  {x['id']} : {x['nom']}, {x['etat']}. {x['texte']}")
        print("SUSPECTS")
        for x in v["personnages"]:
            if not x["victime"]:
                presse = any(q["presse"] for q in (x.get("dialogue") or {"questions": []})["questions"])
                print(f"  {x['id']} : {x['nom']}, {x['metier']}", "(pas encore interroge)" if not x["interroge"] else "(tu as de quoi le presser)" if presse else "")
        print(f"LIENS {v['liens']['trouves']} / {v['liens']['total']}   PENALITES {v['penalites']}   CAFE {v['cafe']['reste']} gorgees")
        self.fils()

    def fils(self):
        print(f"FILS TENDUS {len(self.p['fils'])} / {self.vue['tailleTrio']}")
        for i, f in enumerate(self.p["fils"], 1):
            print(f"  {i}. {self.ligne(self.carte(str(self.numero(f['de']))))} -- {self.ligne(self.carte(str(self.numero(f['vers']))))} : {f['raison']}")

    def cartes(self):
        for code in self.p["numeros"]:
            print(self.ligne(self.carte(str(self.numero(code)))))

    def fouiller(self, lieu):
        self.montrer(self.jouer({"type": "fouiller", "lieu": lieu})["nouvelles"])

    def fiche(self, qui):
        s = self.suspect(qui)
        print(f"{s['nom']}, {s['age']} ans, {s['metier']}. {s['ligne']}", *s["connu"], s["signe"], sep="\n  ")

    def parler(self, qui):
        self.suspect(qui)
        nouvelles = self.jouer({"type": "interroger", "qui": qui})["nouvelles"]
        d = self.suspect(qui)["dialogue"]
        print(self.nom(qui), ":", d["accueil"]["texte"], self.visage(d["accueil"]))
        self.montrer(nouvelles)
        for i, q in enumerate(d["questions"], 1):
            print(f"  question {i}. {q['question']}", "  <- INSISTER" if q["presse"] else "")

    def visage(self, replique):
        if replique["humeur"] != "d":
            return ""
        return "(il change de visage)" if self.p["langue"] == "fr" else "(his face changes)"

    def question(self, qui, n):
        q = self.suspect(qui)["dialogue"]["questions"][int(n) - 1]
        print("Toi :", q["question"], "\n" + self.nom(qui), ":", q["reponse"]["texte"], self.visage(q["reponse"]))

    def lire(self, *numeros):
        for n in numeros:
            c = self.carte(n)
            print(self.ligne(c))
            if c["genre"] != "document":
                print("   ", c["texte"])
                continue
            image = ICI / f"carte-{n}.jpg"
            image.write_bytes(poster("/api/document", {"langue": self.p["langue"], "sauvegarde": self.p["sauvegarde"], "id": c["id"]}))
            print("    image a ouvrir :", image)

    def fil(self, a, b, raison):
        if raison not in RAISONS:
            sys.exit("raison : heure, lieu ou objet")
        if len(self.p["fils"]) >= self.vue["tailleTrio"]:
            sys.exit("assez de fils : propose-les, ou retires-en un")
        self.p["fils"].append({"de": self.carte(a)["id"], "vers": self.carte(b)["id"], "raison": raison})
        self.garder()
        self.fils()

    def retirer(self, n):
        self.p["fils"].pop(int(n) - 1)
        self.garder()
        self.fils()

    def proposer(self):
        r = self.jouer({"type": "proposer", "fils": self.p["fils"]})
        if r["type"] == "conseil":
            return self.conseil(r)
        if not r["tient"]:
            combien = f"Fils qui tiennent : {r['justes']} sur {self.vue['tailleTrio']}." if "justes" in r else ""
            return print("CA NE TIENT PAS.", combien, "Le premier refus est offert." if r["gratuit"] else "Ce refus te coute un point.")
        self.p["fils"] = []
        self.garder()
        print("TOUT TIENT.")
        self.montrer(r["nouvelles"])
        for x in r["lieux"]:
            print("MAINTENANT OUVERT :", x, self.nom(x))
        if self.vue["fini"]:
            print("\nTout est sur le tableau.", *self.vue["accusation"]["defi"], sep="\n")

    def conseil(self, r):
        """Une erreur de methode : expliquee, gratuite, et le trio n'est pas juge."""
        if r["quoi"] == "deja":
            self.p["fils"] = [f for f in self.p["fils"] if {f["de"], f["vers"]} != set(r["fil"].values())]
            self.garder()
            print("CE LIEN EST DEJA PROUVE :", " - ".join(next(c["titre"] for c in self.vue["cartes"] if c["id"] == i) for i in r["fil"].values()) + ". Ce fil est retire, tire un autre fil.")
        elif r["quoi"] == "accord":
            print("UN DE CES FILS RELIE DEUX CARTES D'ACCORD. Un fil rouge relie un mensonge a ce qui le casse.")
        else:
            print("DEUX DE CES FILS PROUVENT LA MEME CHOSE. Un seul suffit.")

    def cafe(self):
        r = self.jouer({"type": "boire", "tendus": [{"de": f["de"], "vers": f["vers"]} for f in self.p["fils"]]})
        print("Il est froid." if r["froid"] else self.vue["cafe"]["indices"][-1])

    def questions(self):
        print("Qui ?", *self.vue["accusation"]["questions"].values(), sep="\n")

    def accuser(self, qui, *pieces):
        if len(pieces) != 3:
            sys.exit("il faut trois cartes : l'arme, le trucage, le mobile")
        arme, ruse, mobile = (self.carte(n)["id"] for n in pieces)
        self.jouer({"type": "accuser", "qui": qui, "arme": arme, "ruse": ruse, "mobile": mobile})
        self.rapport()

    def rapport(self):
        f = self.vue.get("fin") or sys.exit("pas encore")
        print("JUSTE" if f["juste"] else "FAUX", f"{f['total']} / {f['max']}, {f['grade']}")
        for x in f["scene"]:
            print("Toi :" if x["qui"] == "moi" else self.nom(f["accuse"]) + " :", x["texte"])
        print(*f["conclusion"], "", f["verite"]["resume"], sep="\n")
        for x in f["verite"]["chronologie"] + f["verite"]["pourquoiPas"]:
            print(" -", *x)
        for x in f["postes"]:
            print(f"   {x['titre']} : {x['points']} / {x['max']}. {x['attendu']}")


def main(commande="aide", *mots):
    if commande == "trousse":
        return trousse(*mots)
    if commande == "aide":
        return print(AIDE)
    if commande == "nouvelle":
        return Jeu(mots[0] if mots else "en").lettre()
    if commande.startswith("_") or commande in ("jouer", "garder", "numero", "carte", "nom", "ligne", "montrer", "suspect") or not hasattr(Jeu, commande):
        sys.exit(AIDE)
    getattr(Jeu(), commande)(*mots)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main(*sys.argv[1:])
