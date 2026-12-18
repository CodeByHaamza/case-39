"""Les douze documents en espagnol, en allemand, en italien et en portugais.

Les pages sont celles de documents.py : seuls les mots changent, pris dans langues/<langue>.json.
Un texte sans traduction arrete tout. Une phrase anglaise oubliee sur un document ne se verrait qu'en jouant.
Le francais a ses propres pages (documents_fr.py), ecrites avant celles-ci.
"""
import re
from unittest import mock

import documents
from decors import plan
from langues import mots

# Ce qui ne se traduit pas : les noms, les signatures, les codes du kit papier, les tirets de la caisse.
PAREIL = re.compile(r"[-\d]+|[DITX]\d+|ECHOTONE|Echotone|Meridian Records|Arthur Vance|(Dr\. )?A\. Lorme|H\. Sterling|V\. Moretti|Miles K\.|M\. K\.|M\.|Sam|Lou")


def tous(langue):
    textes, manque = mots(langue)["documents"], []
    poses = {*mots(langue)["plan"].values(), "BAR", "piano"}  # le plan arrive deja traduit

    def dire(s):
        coeur = s.strip()
        if not coeur or coeur in poses or PAREIL.fullmatch(coeur):
            return s
        if re.fullmatch(r"\d+\.\d\d", coeur):
            return s.replace(".", ",")
        if re.fullmatch(r"\d\d:\d\d", coeur):
            return s.replace(":", "h") if langue == "pt" else s
        if coeur not in textes:
            manque.append(coeur)
        return s.replace(coeur, textes.get(coeur, coeur))

    traduire = lambda html: re.sub(r">([^<>]+)<", lambda m: f">{dire(m[1])}<", html)
    page, machine, tapes = documents.page, documents.machine, []

    def machine_traduite(texte):
        # La Remington coupe les mots autour de chaque « e » : on traduit avant, et page() n'y touche plus.
        tapes.append(machine(traduire(texte)))
        return f"<!--{len(tapes) - 1}-->"

    def page_traduite(corps, classe="", ref=""):
        return page(re.sub(r"<!--(\d+)-->", lambda m: tapes[int(m[1])], traduire(corps)), classe, ref)

    with mock.patch.multiple(documents, page=page_traduite, machine=machine_traduite, heure=lambda h: h, plan=lambda: plan(langue)):
        pages = documents.tous()
    assert not manque, f"{langue}, sans traduction : {manque}"
    return pages
