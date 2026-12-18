"""Les mots des documents, du plan et des objets, pour les langues qui reprennent les dessins anglais."""
import json
from functools import cache
from pathlib import Path

LANGUES = ("es", "de", "it", "pt")


@cache
def mots(langue):
    """{ documents: { anglais: traduction }, plan: { cle: mot }, objets: { frappe, disque, programme } }"""
    return json.loads((Path(__file__).parent / f"{langue}.json").read_text(encoding="utf-8"))
