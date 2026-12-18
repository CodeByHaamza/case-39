"""Verifie qu'une affaire se resout, et d'une seule facon. Sans dependance.

    python atelier/verifier.py

C'est le test a mettre dans la CI du jeu : une affaire qui ne passe pas ici
ne part pas en ligne.
"""
import json
import re
import sys
from itertools import combinations
from pathlib import Path


# Les mots qui donneraient la solution, par affaire et par langue.
# "Meridian Records" est le nom d'une maison de disques : il a le droit.
INTERDITS = {1: {"fr": ("disque", "enregistr", "belinski", "chantage", "assassin"),
             "en": (r"(?<!meridian )record", "belinski", "blackmail", "killer", "murderer", "turntable"),
             "es": ("disco", "graba", "belinski", "chantaj", "asesin"),
             "de": ("schallplatte", "aufnahme", "aufgenommen", "belinski", "erpress", "mörder"),
             "it": (r"\bdisc(o|hi)\b", "registra", "belinski", "ricatt", "assassin"),
             "pt": (r"\bdiscos?\b", r"grava(?!ta)", "belinski", "chantag", "assassin")},
             2: {"fr": (r"\bcrics?\b", "tuyau", "danny", "daniel", "frère", "vengeance", "assassin", "ivre"),
                 "en": (r"\bjacks?\b", r"\bhose", "danny", "daniel", "brother", "revenge", "killer", "murderer", "drunk"),
                 "es": (r"\bgatos?\b", r"\btubo", "danny", "daniel", "herman", "vengan", "asesin", "ebrio"),
                 "de": ("wagenheber", "schlauch", "danny", "daniel", "bruder", r"\brache", "mörder", "trunken"),
                 "it": (r"\bcric\b", r"\btubo", "danny", "daniel", "fratell", "vendett", "assassin", "ubriac"),
                 "pt": ("macaco", r"\btubo", "danny", "daniel", "irmão", "vingan", "assassin", "embriag")},
             3: {"fr": ("testament", "vingt-cinq minutes", "farine", "abbott", "assassin", "meurtr", "1901"),
                 "en": ("testament", "last will", "twenty-five minutes", r"\bflour", "abbott", "murder", "killer", "1901"),
                 "es": ("testamento", "veinticinco minutos", "harina", "abbott", "asesin", "1901"),
                 "de": ("testament", "fünfundzwanzig minuten", "mehl", "abbott", "mörder", "1901"),
                 "it": ("testamento", "venticinque minuti", "farina", "abbott", "assassin", "1901"),
                 "pt": ("testamento", "vinte e cinco minutos", "farinha", "abbott", "assassin", "1901")}}

# Comment le dernier face-a-face peut finir, selon son genre (jeu/src/moteur/affaire.ts).
ISSUES = {"duel": {"tete", "main", "jambe", "tard"}, "poursuite": {"rattrape", "perdu"}, "combat": {"assomme", "blesse"}}


# Les decors que l'ecran sait filmer a la fin (jeu/src/ecran/plans.ts).
DECORS_FIN = {"ruelle", "couloir", "cellule", "cimetiere", "scene", "rue", "pont", "table"}


def pieces_visibles(a, valides):
    """Tout ce que les enqueteurs peuvent avoir, une fois ces liens valides."""
    v = {x["id"] for x in a["documents"] if x["ou"] == "depart"} | {x["id"] for x in a["temoignages"]}
    conf = {x["id"]: x for x in a["confrontations"]}
    ouverts = {x["id"] for x in a["lieux"] if not x.get("ferme")}
    for l in a["liens"]:
        if l["n"] in valides:
            v.add(l["donne"])
            for d in conf[l["donne"]]["donne"]:
                (ouverts if d in {x["id"] for x in a["lieux"]} else v).add(d)
    for x in a["lieux"]:
        if x["id"] in ouverts:
            v |= set(x["contient"])
    # Une empreinte se releve sur l'objet qu'on tient.
    return v | {e["id"] for e in a.get("empreintes", []) if e["sur"] in v}


def issues(a):
    """Toutes les facons dont une affaire finit : celles du face-a-face, et un innocent accuse."""
    return ISSUES[a["verite"]["duel"].get("genre", "duel")] | {p["id"] for p in a["personnages"] if not p.get("victime")} - {a["verite"]["coupable"]}


def verifier(a):
    erreurs = []
    dire = lambda ok, texte: None if ok else erreurs.append(texte)
    tous = {x["id"] for k in ("indices", "temoignages", "confrontations", "documents", "empreintes") for x in a.get(k, [])}
    liens = {l["n"]: l for l in a["liens"]}
    trouvables = lambda val: {n for n, l in liens.items() if n not in val and l["a"] in (v := pieces_visibles(a, val)) and any(b in v for b in l["b"])}

    # Chaque piece citee existe, et chaque piece est a un seul endroit.
    for l in a["liens"]:
        for c in (l["a"], *l["b"], l["donne"], *(c for p in l.get("aussi", []) for c in p)):
            dire(c in tous, f"lien {l['n']} : {c} n'existe pas")
        dire(len(l["indices"]) == 3, f"lien {l['n']} : il faut trois pistes")
    for x in a["lieux"]:
        dire(bool(x.get("ferme")) == ("texteOuvert" in x), f"{x['id']} : un lieu ferme, et lui seul, a un texte pour quand il s'ouvre")
        dire(len(x.get("annonce", [])) == (2 if x.get("ferme") else 0), f"{x['id']} : deux phrases pour le film de sa porte, s'il est ferme au depart")
        # Les mots de son decor diraient ce qu'il y a derriere la porte : le serveur les garde jusque-la.
        # Le navigateur a les lieux ouverts de la premiere affaire ; pour les autres, tout vient du serveur.
        dire((a["numero"] > 1 or bool(x.get("ferme"))) == ("decor" in x), f"{x['id']} : les mots du decor sont dans l'affaire, sauf pour un lieu ouvert de la premiere")
    places = [c for x in a["lieux"] for c in x["contient"]]
    dire(len(places) == len(set(places)), "une piece est dans deux lieux")
    for x in a["indices"]:
        dire(x["id"] in next(y for y in a["lieux"] if y["id"] == x["lieu"])["contient"], f"{x['id']} n'est pas dans {x['lieu']}")

    # Une empreinte est sur un objet qui se trouve, a quelqu'un de l'affaire. Une seule par objet : on ne saurait pas laquelle on releve.
    emp, gens = a.get("empreintes", []), {p["id"] for p in a["personnages"]}
    for e in emp:
        dire(e["sur"] in tous and e["qui"] in gens and e.get("nom") and e.get("texte"), f"{e['id']} : une empreinte attend un objet, quelqu'un, un nom et un texte")
    dire(len({e["sur"] for e in emp}) == len(emp), "empreintes : deux sur le meme objet")
    if a["numero"] > 1:
        for p in a["personnages"]:
            dire(bool(p.get("victime")) != (p.get("lieu") in {x["id"] for x in a["lieux"] if not x.get("ferme")}), f"{p['id']} : il faut dire dans quel lieu ouvert se tient chaque suspect")

    # Tout finit par se trouver.
    dire(pieces_visibles(a, set(liens)) == tous, f"introuvables : {sorted(tous - pieces_visibles(a, set(liens)))}")

    # Quel que soit l'ordre des trios, on arrive au bout. On compte aussi les
    # moments ou il reste moins de trois liens a portee : le meneur l'annonce.
    vus, courts, bloques, tot = set(), 0, 0, set()
    pile = [frozenset()]
    while pile:
        val = pile.pop()
        if val in vus or len(val) == len(liens):
            continue
        vus.add(val)
        libres = trouvables(val)
        v = pieces_visibles(a, val)
        tot |= {n for n, l in liens.items() if n not in val | libres and any(set(p) <= v for p in l.get("aussi", []))}
        if not libres:
            bloques += 1
        elif len(libres) < 3:
            courts += 1
            pile.append(val | libres)
        else:
            pile += [val | set(t) for t in combinations(sorted(libres), 3)]
    dire(not bloques, f"{bloques} parties bloquees")

    # Une autre paire vaut son lien, mais elle ne l'ouvre jamais avant les siennes : le compte des liens a portee reste juste.
    dire(not tot, f"liens {sorted(tot)} : une paire de « aussi » se trouve avant le lien")

    # Deux liens ne se confondent pas : la meme paire ne vaut qu'une fois. Et deux cartes d'accord n'en font aucun.
    paires = [frozenset(p) for l in a["liens"] for p in [*((l["a"], b) for b in l["b"]), *l.get("aussi", [])]]
    paires += [frozenset(p) for p in a.get("accords", [])]
    dire(all(len(p) == 2 and p <= tous for p in paires), "une paire a une carte inconnue, ou deux fois la meme")
    doubles = sorted("+".join(sorted(p)) for p in set(paires) if paires.count(p) > 1)
    dire(not doubles, f"la meme paire sert deux fois : {doubles}")

    # Un seul coupable : les autres etaient ailleurs quand il fallait une main
    # sur le tourne-disque, et chaque alibi tient par une piece trouvable.
    f, coupable = a["faits"], a["verite"]["coupable"]
    suspects = {p["id"] for p in a["personnages"] if not p.get("victime")}
    libres = {s for s in suspects if s not in f["ailleurs"] or not any(f["ailleurs"][s]["debut"] <= t < f["ailleurs"][s]["fin"] for t in f["changements"])}
    dire(libres == {coupable}, f"personnes sans alibi : {sorted(libres)}")
    for s, e in f["ailleurs"].items():
        dire(all(p in tous for p in e["preuves"]), f"{s} : une preuve d'alibi n'existe pas")

    # Les dialogues du jeu : une premiere phrase, des questions, et ce qui les trouble.
    for p in a["personnages"]:
        if p.get("victime"):
            continue
        j = p.get("jeu", {})
        dire(isinstance(j.get("accueil"), str) and j["accueil"], f"{p['id']} : pas de premiere phrase (jeu.accueil)")
        for q in j.get("questions", []):
            dire(len(q) == 2 or (len(q) == 3 and q[2] == "d"), f"{p['id']} : question mal formee {q[:1]}")
        # touche : la piece qui le trouble -> l'aveu qui le soulage. Il presse tant que l'aveu manque.
        t = j.get("touche") or {}
        dire(t and all(c in tous and x in tous for c, x in t.items()), f"{p['id']} : jeu.touche vide ou une piece n'existe pas")
        pr = j.get("presser", [])
        dire(len(pr) == 3 and pr[0] in t, f"{p['id']} : jeu.presser attend [piece de jeu.touche, question, reponse]")

    # La fin : des pieces justes pour chaque question, et une replique pour chaque cas.
    v, fin, postes = a["verite"], a["verite"].get("confrontation", {}), ("arme", "ruse", "mobile")
    justes = [c for k in postes for c in v.get("pieces", {}).get(k, [])]
    dire(all(v.get("pieces", {}).get(k) for k in postes) and all(c in tous for c in justes), "verite.pieces : il faut des pieces qui existent pour arme, ruse et mobile")
    dire(len(justes) == len(set(justes)), "verite.pieces : une piece repond a deux questions")
    dire(len(a["bareme"]) == 4 and sum(n for *_, n in a["bareme"]) == a["rangs"][0][0], "bareme : quatre lignes (qui, arme, ruse, mobile), dont la somme donne le premier rang")
    dire(a["rangs"] == sorted(a["rangs"], key=lambda r: -r[0]) and a["rangs"][-1][0] == 0, "rangs : du plus haut au plus bas, jusqu'a zero")
    replique = lambda r: isinstance(r, list) and len(r) == 2 and r[0] and r[1] in "abd"
    dire(all(fin.get("depose", {}).get(k) for k in postes) and fin.get("ouverture"), "confrontation : il manque une phrase de l'inspecteur")
    dire(all(replique(fin.get("coupable", {}).get(k)) for k in ("accueil", "aveu", "doute")), "confrontation : accueil, aveu et doute attendent [texte, humeur]")
    dire(all(replique(fin.get("coupable", {}).get(k, {}).get(c)) for k in postes for c in ("juste", "faux")), "confrontation : une reponse du coupable manque")
    dire(set(fin.get("dementis", {})) == suspects - {coupable} and all(replique(r) for r in fin.get("dementis", {}).values()), "confrontation : un dementi par suspect innocent")
    q = a.get("accusation", {})
    dire(all(q.get("questions", {}).get(k) for k in postes) and q.get("defi"), "accusation : il faut le defi et trois questions")
    dire(set(q.get("rang", {})) == suspects and all(q["rang"].values()), "accusation.rang : une phrase par suspect, quand on les reunit")

    # La fin a l'ecran : le duel, puis des plans et un epilogue pour chaque issue. Un innocent accuse est une issue.
    duel, fins = a["verite"].get("duel", {}), a["verite"].get("fins", {})
    cibles = ISSUES.get(duel.get("genre", "duel"), set())
    dire(replique(duel.get("annonce")) and duel.get("geste") and set(duel.get("apres", {})) == cibles, "duel : il faut l'annonce, le geste, et une phrase par issue")
    dire(len(duel.get("course", [])) == (2 if duel.get("genre") == "poursuite" else 0), "duel : deux phrases pour courir jusqu'a la voiture, avant une poursuite")
    dire(set(fins) == cibles | (suspects - {coupable}), "fins : une par issue du duel, et une par innocent")
    for nom, f in fins.items():
        dire(len(f["epilogue"]) >= 3 and all(f["epilogue"]), f"fins.{nom} : un epilogue d'au moins trois paragraphes")
        dire(len(f["plans"]) >= 2 and all(d in DECORS_FIN and (qui is None or qui in suspects) and t for d, qui, t in f["plans"]), f"fins.{nom} : un plan attend [decor, qui, texte]")

    # Un fil, une accusation, le carnet ne montrent que le titre : deux cartes du meme nom y sont impossibles a distinguer.
    titres = {}
    for c in a["indices"] + a["temoignages"] + a["confrontations"] + a["documents"] + emp:
        titres.setdefault((c.get("nom") or c["sujet"]).casefold(), []).append(c["id"])
    for titre, ids in titres.items():
        dire(len(ids) == 1, f"{', '.join(ids)} : le meme titre, « {titre} »")

    # La grille de la soiree : une ligne toutes les cinq minutes, et un nom court par lieu pour ses cases.
    heures = a.get("soiree", {}).get("heures", [])
    minute = lambda h: (lambda n: n[0] * 60 + n[1])([int(x) for x in re.findall(r"\d+", h)])
    dire(len(heures) > 1 and all(minute(y) - minute(x) == 5 for x, y in zip(heures, heures[1:])) and a["soiree"].get("consigne"), "soiree : les heures doivent se suivre de cinq en cinq minutes")
    dire(all(l.get("court") for l in a["lieux"]), "lieux : il manque un nom court")

    # Les enqueteurs ne lisent jamais la solution.
    public = json.dumps([a["briefing"], q.get("questions"), a.get("mots"), [{k: v for k, v in p.items() if k != "jeu"} for p in a["personnages"]], [{k: v for k, v in x.items() if k != "decor"} for x in a["lieux"]]], ensure_ascii=False).lower()
    for mot in INTERDITS.get(a["numero"], {}).get(a.get("langue", "fr"), ()):
        dire(not re.search(mot, public), f"« {mot} » est ecrit dans ce que les enqueteurs ont au depart")
    return erreurs, {"etats": len(vus), "courts": courts, "depart": sorted(trouvables(set()))}


if __name__ == "__main__":
    bon = True
    toutes = [json.loads(f.read_text(encoding="utf-8")) for f in sorted((Path(__file__).parent.parent / "affaire").rglob("*.json"))]
    for a in sorted(toutes, key=lambda a: a["numero"]):
        erreurs, r = verifier(a)
        avant = next((x for x in toutes if x["numero"] == a["numero"] - 1 and x["langue"] == a["langue"]), None)
        if a["numero"] > 1:
            film = a.get("prologue", {})
            if not avant or set(film.get("selon", {})) != issues(avant) or not film.get("suite"):
                erreurs.append("prologue : une phrase pour chaque fin de l'affaire d'avant, puis la suite")
        if a["numero"] not in INTERDITS:
            erreurs.append("INTERDITS : il manque les mots qui donneraient la solution de cette affaire")
        bon &= not erreurs
        print(f"{a['titre']} : " + ("se resout, un seul coupable" if not erreurs else "A CORRIGER"))
        print(f"  {len(a['liens'])} liens, {r['etats']} chemins suivis, {r['courts']} fois moins de trois liens a portee, au depart : {r['depart']}")
        for e in erreurs:
            print("  -", e)
    sys.exit(not bon)
