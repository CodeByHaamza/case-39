"""L'affaire dans Neo4j : le graphe cherche tout seul qui se contredit, et qui n'a pas d'alibi.

    make graphe                 # lance Neo4j, range l'affaire, pose les questions
    python atelier/graphe.py    # la meme chose, si Neo4j tourne deja

Un outil d'atelier, a cote de verifier.py : le jeu ne s'en sert pas.
Qui est ou, et quand, d'apres chaque carte, est dans graphe.json. Le reste vient de l'affaire.
Le programme echoue si le graphe et l'affaire ne sont pas d'accord :
une contradiction que le jeu refuserait, un lien de lieu que le graphe ne voit pas, deux cartes
« d'accord » qui se contredisent, ou plus d'une personne sans alibi.
"""
import base64
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

ICI = Path(__file__).parent
URL = os.environ.get("GRAPHE_URL", "http://127.0.0.1:7474")  # pas « localhost » : Windows y perd deux secondes par requete
ACCES = os.environ.get("GRAPHE_ACCES", "neo4j/velours-noir")  # une base locale, jetable, sans rien de secret

# Deux cartes parlent de la meme personne, au meme moment, et ne peuvent pas avoir raison toutes les deux :
# elle est dans deux lieux a la fois, ou la ou l'autre jure qu'elle n'etait pas.
# « passe » n'a pas d'heure sure : il faut que l'autre carte couvre tout le moment possible.
CONTRADICTIONS = """
MATCH (x:Piece)-[:PLACE]->(p:Presence)-[:DE]->(qui:Personne)<-[:DE]-(q:Presence)<-[:PLACE]-(y:Piece),
      (p)-[:A]->(ici:Lieu), (q)-[:A]->(la:Lieu)
WHERE x <> y AND p.sens <> 'jamais' AND q.sens <> 'passe'
  AND CASE p.sens WHEN 'la' THEN p.debut < q.fin AND q.debut < p.fin
                  ELSE q.debut <= p.debut AND p.fin <= q.fin END
  AND CASE q.sens WHEN 'jamais' THEN EXISTS { (ici)-[:DANS*0..]->(la) }
                  ELSE NOT EXISTS { (ici)-[:DANS*0..]->(la) } AND NOT EXISTS { (la)-[:DANS*0..]->(ici) } END
WITH CASE WHEN x.id < y.id THEN [x, y] ELSE [y, x] END AS paire, qui
RETURN paire[0].id AS a, paire[1].id AS b, paire[0].nom AS nom_a, paire[1].nom AS nom_b, collect(DISTINCT qui.nom) AS qui
ORDER BY a, b
"""

# Le solo est un disque : il faut une main dans la regie a chaque changement de face.
# Un alibi, c'est une preuve qui met la personne ailleurs a cette heure-la, ou sa parole si une preuve l'y a vue aussi.
SANS_ALIBI = """
MATCH (s:Personne {role: 'suspect'})
WHERE NOT EXISTS {
  MATCH (x:Piece)-[:PLACE]->(p:Presence {sens: 'la'})-[:DE]->(s), (p)-[:A]->(ici:Lieu)
  WHERE ici.id <> 'regie' AND any(t IN $changements WHERE p.debut <= localtime(t) < p.fin)
    AND (x.genre = 'preuve' OR EXISTS {
      MATCH (:Piece {genre: 'preuve'})-[:PLACE]->(v:Presence {sens: 'la'})-[:DE]->(s), (v)-[:A]->(ici)
      WHERE v.debut < p.fin AND p.debut < v.fin
    })
}
RETURN s.id AS id, s.nom AS nom
"""

CHARGER = [
    ("CREATE CONSTRAINT IF NOT EXISTS FOR (x:Piece) REQUIRE x.id IS UNIQUE", None),
    ("MATCH (n:Personne|Lieu|Piece|Presence) DETACH DELETE n", None),
    ("UNWIND $l AS x CREATE (:Personne {id: x.id, nom: x.nom, role: x.role})", "personnes"),
    ("UNWIND $l AS x CREATE (:Lieu {id: x.id, nom: x.nom})", "lieux"),
    ("UNWIND $l AS x MATCH (a:Lieu {id: x.id}), (b:Lieu {id: x.dans}) CREATE (a)-[:DANS]->(b)", "lieux"),
    ("UNWIND $l AS x CREATE (:Piece {id: x.id, nom: x.nom, genre: x.genre})", "pieces"),
    ("UNWIND $l AS x MATCH (c:Piece {id: x.id}), (p:Personne {id: x.qui}) CREATE (c)-[:DIT_PAR]->(p)", "pieces"),
    ("UNWIND $l AS x MATCH (c:Piece {id: x.id}), (l:Lieu {id: x.lieu}) CREATE (c)-[:TROUVEE]->(l)", "pieces"),
    ("""UNWIND $l AS x MATCH (c:Piece {id: x[0]}), (p:Personne {id: x[1]}), (l:Lieu {id: x[3]})
        CREATE (c)-[:PLACE]->(n:Presence {sens: x[2], debut: localtime(x[4]), fin: localtime(x[5])}), (n)-[:DE]->(p), (n)-[:A]->(l)""", "presences"),
    ("UNWIND $l AS x MATCH (a:Piece {id: x.a}), (b:Piece {id: x.b}) CREATE (a)-[:LIEN {n: x.n, raison: x.raison}]->(b)", "liens"),
    ("UNWIND $l AS x MATCH (a:Piece {id: x[0]}), (b:Piece {id: x[1]}) CREATE (a)-[:ACCORD]->(b)", "accords"),
]


def demander(requete, **parametres):
    """Une requete par l'API HTTP de Neo4j : une ligne par dictionnaire."""
    r = urllib.request.Request(
        f"{URL}/db/neo4j/query/v2",
        json.dumps({"statement": requete, "parameters": parametres}).encode(),
        {"Content-Type": "application/json", "Accept": "application/json",
         "Authorization": "Basic " + base64.b64encode(ACCES.replace("/", ":", 1).encode()).decode()},
    )
    try:
        d = json.load(urllib.request.urlopen(r, timeout=30))["data"]
    except urllib.error.HTTPError as e:
        sys.exit(f"Neo4j refuse : {e.read().decode()}")
    except urllib.error.URLError as e:
        sys.exit(f"Neo4j ne repond pas sur {URL} ({e.reason}). Lance-le avec : make graphe")
    return [dict(zip(d["fields"], v)) for v in d["values"]]


def lignes(a, g):
    """L'affaire et graphe.json, ranges comme CHARGER les attend."""
    piece = lambda x, genre, **k: {"id": x["id"], "nom": x.get("nom") or x["sujet"], "genre": genre, "qui": None, "lieu": None, **k}
    return {
        "personnes": [{"id": p["id"], "nom": p["nom"], "role": "victime" if p.get("victime") else "suspect"} for p in a["personnages"]],
        "lieux": [{"id": l["id"], "nom": l["nom"], "dans": None} for l in a["lieux"]]
        + [{"id": i, "nom": nom, "dans": dans} for i, (nom, dans) in g["lieux"].items()],
        "pieces": [piece(d, "preuve", lieu=d["ou"]) for d in a["documents"]]
        + [piece(i, "preuve", lieu=i["lieu"]) for i in a["indices"]]
        + [piece(t, "parole", qui=t["qui"]) for t in a["temoignages"] + a["confrontations"]],
        "presences": g["presences"],
        "liens": [{"n": n, "raison": r, "a": x, "b": y} for (x, y), (n, r) in paires(a).items()],
        "accords": a["accords"],
    }


def paires(a):
    """Chaque paire que le jeu accepte, et le lien qu'elle prouve."""
    return {tuple(sorted(p)): (l["n"], l["raison"]) for l in a["liens"] for p in [*((l["a"], b) for b in l["b"]), *l.get("aussi", [])]}


def main():
    a = json.loads((ICI.parent / "affaire" / "fr" / "la-derniere-note.json").read_text(encoding="utf-8"))
    g = json.loads((ICI / "graphe.json").read_text(encoding="utf-8"))
    tout, fautes = lignes(a, g), []
    for requete, quoi in CHARGER:
        demander(requete, **({"l": tout[quoi]} if quoi else {}))
    # Neo4j saute sans rien dire une ligne dont un nom n'existe pas.
    connus = [{x["id"] for x in tout[k]} for k in ("pieces", "personnes", "lieux")] + [{"la", "jamais", "passe"}]
    fautes += [f"graphe.json, un mot inconnu : {p}" for p in g["presences"] if any(x not in c for x, c in zip((p[0], p[1], p[3], p[2]), connus))]

    acceptees, trouvees = paires(a), {}
    print("Ce que le graphe trouve tout seul :\n")
    for c in demander(CONTRADICTIONS):
        n = acceptees.get((c["a"], c["b"]), (None,))[0]
        trouvees[c["a"], c["b"]] = n
        print(f"  {f'lien {n}' if n else 'AUCUN ':7} {c['a']:>3} + {c['b']:<3}  {c['nom_a']} / {c['nom_b']} ({', '.join(c['qui'])})")
        if not n:
            fautes.append(f"{c['a']} et {c['b']} se contredisent, et le jeu refuserait ce fil : il va dans « aussi »")
    vus = {n for n in trouvees.values() if n}
    for l in a["liens"]:
        if l["raison"] == "lieu" and l["n"] not in vus:
            fautes.append(f"le lien {l['n']} compare des lieux, et le graphe ne le voit pas")
    for p in a["accords"]:
        if tuple(sorted(p)) in trouvees:
            fautes.append(f"{p[0]} et {p[1]} se contredisent, et l'affaire les dit d'accord")
    reste = [l["n"] for l in a["liens"] if l["n"] not in vus]
    print(f"\n{len(vus)} liens sur {len(a['liens'])}. Les autres ({', '.join(map(str, reste))}) ne parlent pas de presence : un objet, une signature, une panne.")

    libres = demander(SANS_ALIBI, changements=a["faits"]["changements"])
    print(f"Sans alibi pendant les {len(a['faits']['changements'])} changements de face : {', '.join(x['nom'] for x in libres) or 'personne'}")
    if [x["id"] for x in libres] != [a["verite"]["coupable"]]:
        fautes.append("il faut une seule personne sans alibi, et que ce soit la bonne")

    for f in fautes:
        print(f"  FAUTE : {f}")
    print(f"\nPour regarder : {URL}, avec {ACCES.replace('/', ' et ')}. Par exemple : MATCH (n) RETURN n")
    sys.exit(bool(fautes))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
