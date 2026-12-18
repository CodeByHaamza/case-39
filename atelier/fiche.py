"""Ecrit la fiche d'une affaire, pour qui travaille dessus : docs/8-affaire-2.md, docs/9-affaire-3.md.

    python atelier/fiche.py            toutes celles qui ont un dossier dans affaire/
    python atelier/fiche.py 2

La premiere affaire a la sienne dans fabriquer.py, avec le kit a imprimer.
"""
import json
import sys
from pathlib import Path

RACINE = Path(__file__).parent.parent


def fiche(n):
    a = json.loads((RACINE / "affaire" / str(n) / "fr.json").read_text(encoding="utf-8"))
    v, gens = a["verite"], {p["id"]: p for p in a["lieux"] + a["personnages"]}
    pieces = {x["id"]: x for k in ("indices", "temoignages", "confrontations", "documents", "empreintes") for x in a.get(k, [])}
    qui = lambda i: gens[i]["nom"] if i in gens else i.capitalize()
    nom = lambda i: pieces[i].get("nom") or f"« {pieces[i]['sujet']} », par {qui(pieces[i]['qui'])}"
    l = [f"<!-- Fabrique par atelier/fiche.py depuis affaire/{n}/fr.json : ne pas modifier a la main. -->", "", f"# Affaire {n} : {a['titre']}", "",
         "> **Attention, tout est dedans** : le coupable, le comment, le pourquoi.", "", f"{a['date']}. {v['resume']}", "", "## La nuit", "", "| Quand | Quoi |", "|---|---|"]
    l += [f"| {q} | {t} |" for q, t in v["chronologie"]]
    l += ["", "## Les personnages", "", "| Qui | Âge | Métier | Ce qui est caché | Son rouge |", "|---|---|---|---|---|"]
    l += [f"| **{p['nom']}** | {p['age']} | {p['metier']} | {p['jeu']['cache'] if 'jeu' in p else 'La victime.'} | {p['signe']} |" for p in a["personnages"]]
    l += ["", "## Les lieux", "", "| Lieu | Ce qu'on y trouve |", "|---|---|"]
    l += [f"| **{x['nom']}**{' (fermé au départ)' if x.get('ferme') else ''} | {', '.join(f'{c} {nom(c)}' for c in x['contient'])} |" for x in a["lieux"]]
    if a.get("empreintes"):
        l += ["", "## Les empreintes", "", "| Carte | Sur | À qui |", "|---|---|---|"]
        l += [f"| {e['id']} | {e['sur']} {nom(e['sur'])} | {qui(e['qui'])} |" for e in a["empreintes"]]
    l += ["", "## Les liens", "", "| Lien | Pièces | Raison | Ce qu'il prouve | Donne |", "|---|---|---|---|---|"]
    l += [f"| {x['n']} | {x['a']} + {' ou '.join(x['b'])} | {x['raison']} | {x['dire']} | {x['donne']} |" for x in a["liens"]]
    for titre, cle in (("Les indices", "indices"), ("Les déclarations", "temoignages"), ("Les confrontations", "confrontations")):
        l += ["", f"## {titre}", ""] + [f"- **{x['id']}, {nom(x['id'])}.** {x['texte']}" for x in a[cle]]
    l += ["", "## Pourquoi un seul coupable", ""] + [f"- **{q}** : {t}" for q, t in v["pourquoi_pas"]]
    chemin = RACINE / "docs" / f"{n + 6}-affaire-{n}.md"
    chemin.write_text("\n".join(l) + "\n", encoding="utf-8", newline="\n")
    print(chemin.relative_to(RACINE).as_posix())


for n in map(int, sys.argv[1:] or sorted(d.name for d in (RACINE / "affaire").iterdir() if d.name.isdigit())):
    fiche(n)
