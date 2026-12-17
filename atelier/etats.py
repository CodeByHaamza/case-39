"""Tous les etats d'une affaire, vus par verifier.py, en JSON. Sans dependance.

    python atelier/etats.py affaire/the-last-note.json

Le test de parite du jeu (jeu/tests/regles.test.ts) compare ces etats a ceux
du moteur TypeScript : le jeu et le verificateur doivent dire la meme chose.
"""
import json
import sys
from itertools import combinations
from pathlib import Path

from verifier import pieces_visibles


def ouverts(a, valides):
    """Les liens qu'on peut trouver, une fois `valides` confirmes."""
    v = pieces_visibles(a, valides)
    return sorted(l["n"] for l in a["liens"] if l["n"] not in valides and l["a"] in v and any(b in v for b in l["b"]))


def etats(a):
    """Le meme parcours que verifier.py : tous les ordres de trios possibles."""
    vus, courts, bloques, sortie = set(), 0, 0, []
    pile = [frozenset()]
    while pile:
        val = pile.pop()
        if val in vus or len(val) == len(a["liens"]):
            continue
        vus.add(val)
        libres = ouverts(a, val)
        sortie.append({"valides": sorted(val), "visibles": sorted(pieces_visibles(a, val)), "ouverts": libres})
        if not libres:
            bloques += 1
        elif len(libres) < 3:
            courts += 1
            pile.append(val | set(libres))
        else:
            pile += [val | set(t) for t in combinations(libres, 3)]
    return {"etats": sortie, "courts": courts, "bloques": bloques}


if __name__ == "__main__":
    print(json.dumps(etats(json.loads(Path(sys.argv[1]).read_text(encoding="utf-8")))))
