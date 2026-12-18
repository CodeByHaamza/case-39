"""Les douze documents et les douze indices en images, pour le jeu a l'ecran : une image par piece.

    python atelier/documents_jeu.py          toutes les affaires, dans toutes les langues
    python atelier/documents_jeu.py es de    seulement ces langues
    python atelier/documents_jeu.py 2 fr     seulement cette affaire

Memes pages que le kit papier (documents.tous en anglais, documents_fr.tous en francais, documents_trad.tous ailleurs),
dans le meme gabarit que fabriquer.py, sans les codes des cartes (D9, X3) qui ne servent qu'au meneur.
Quand deux documents partagent une page, on ne garde que le bloc de chacun : D10
n'arrive qu'avec X2, il ne doit pas se voir sur l'image de D3.

Les images vont dans jeu/documents/<langue>/, hors de jeu/public : le serveur ne les donne
qu'au joueur qui a trouve la piece. Les affaires suivantes ont leur dossier (jeu/documents/2/<langue>/), leurs pages
(documents_2.py, documents_3.py), et leurs empreintes si elles en ont (empreintes.py).
"""
import json
import re
import sys
from functools import partial
from pathlib import Path

import documents
import documents_2
import documents_3
import documents_fr
import empreintes
import documents_trad
import langues
from decors import indice

ICI = Path(__file__).parent
SORTIE = ICI.parent / "jeu" / "documents"
LANGUES = {"en": documents.tous, "fr": documents_fr.tous} | {langue: partial(documents_trad.tous, langue) for langue in langues.LANGUES}

# Les affaires suivantes : chacune a son module de pages.
SUIVANTES = {"2": documents_2, "3": documents_3}

# id -> (numero de page dans tous(), selecteur dans la page, ou None pour la page entiere)
DECOUPE = {
    "D1": (0, None), "D2": (1, None), "D3": (2, ".caisse"), "D10": (2, ".recu"), "D4": (3, None),
    "D5": (4, ".decoupe"), "D6": (5, None), "D7": (6, ":scope > div:nth-of-type(1)"), "D9": (6, ":scope > div:nth-of-type(2)"),
    "D8": (7, ":scope > div:nth-of-type(1)"), "D12": (7, ":scope > div:nth-of-type(2)"), "D11": (8, None),
}


# Le journal est plein : selon la langue, son texte retrecit un peu pour tenir. Les autres pages doivent tenir telles quelles.
TENIR = """() => {
  const coupe = (p) => p.scrollHeight > p.clientHeight;
  const journal = document.querySelector(".journal");
  for (let t = 11.3; coupe(journal) && t > 9.6; t -= 0.1) journal.style.fontSize = t + "pt";
  return [...document.querySelectorAll("section.page")].flatMap((p, n) => (coupe(p) ? [n] : []));
}"""


def main(*voulues):
    from playwright.sync_api import sync_playwright
    affaires = [v for v in voulues if v.isdigit()] or ["1", *SUIVANTES]
    with sync_playwright() as p:
        nav = p.chromium.launch(channel="chromium")
        try:
            for langue in [v for v in voulues if not v.isdigit()] or LANGUES:
                if "1" in affaires:
                    rendre(nav, langue, LANGUES[langue]())
                for n in SUIVANTES:
                    if n in affaires:
                        rendre_suivante(nav, n, langue)
        finally:
            nav.close()


def rendre_suivante(nav, n, langue):
    """Les affaires 2 et 3 : une page par document, une gravure par indice, et les empreintes s'il y en a."""
    module, sortie = SUIVANTES[n], SORTIE / n / langue
    sortie.mkdir(parents=True, exist_ok=True)
    a = json.loads((ICI.parent / "affaire" / n / f"{langue}.json").read_text(encoding="utf-8"))
    pages = module.tous(langue)
    html = ICI / f"_documents_jeu_{n}_{langue}.html"
    html.write_text(f'<!DOCTYPE html><html lang="{langue}"><meta charset="utf-8"><title>Case 39, documents</title><link rel="stylesheet" href="style.css">'
                    f'<style>{module.STYLE}</style><body>{"".join(pages)}</body></html>', encoding="utf-8")
    try:
        o = nav.new_page(device_scale_factor=1.6)
        o.goto(html.as_uri())
        o.evaluate("document.fonts.ready")
        manque = o.evaluate("[...document.fonts].filter(f => f.status === 'error').map(f => f.family)")
        assert not manque, f"polices introuvables : {manque}"
        trop = o.evaluate(TENIR)
        assert not trop, f"{langue} : ces pages debordent, leur fin est coupee : {trop}"
        for rang in range(12):
            o.locator("section.page").nth(rang).screenshot(path=str(sortie / f"D{rang + 1}.jpg"), type="jpeg", quality=82, animations="disabled")
        for id in (f"I{i}" for i in range(1, 13)):
            o.evaluate("svg => document.body.innerHTML = svg", f'<div style="width:500px">{module.indice(id, langue)}</div>')
            o.evaluate("document.fonts.ready")
            o.locator("svg").screenshot(path=str(sortie / f"{id}.jpg"), type="jpeg", quality=85)
        o.close()
    finally:
        html.unlink()
    for e in a.get("empreintes", []):
        empreintes.relevee(e["sur"]).save(sortie / f"{e['id']}.jpg", quality=82)
        empreintes.trace(e["sur"]).save(sortie / f"trace-{e['sur']}.jpg", quality=80)
    for p in a["personnages"] if "empreintes" in a else []:
        empreintes.fiche(p["id"]).save(sortie / f"fiche-{p['id']}.jpg", quality=82)
    print(f"{n}/{langue} : {len(list(sortie.glob('*.jpg')))} images, {sum(f.stat().st_size for f in sortie.glob('*.jpg')) // 1024} Ko")


def rendre(nav, langue, pages):
    sortie = SORTIE / langue
    sortie.mkdir(parents=True, exist_ok=True)
    html = ICI / f"_documents_jeu_{langue}.html"
    html.write_text(f'<!DOCTYPE html><html lang="{langue}"><meta charset="utf-8"><title>Case 39, documents</title><link rel="stylesheet" href="style.css">'
                    f'<style>@page{{size:210mm 297mm;margin:0}}.sans-marge{{padding:0}}.decoupe{{border-color:transparent}}.decoupe::before{{content:none}}.refp,.consigne{{display:none}}</style><body>{"".join(pages)}</body></html>', encoding="utf-8")
    try:
        o = nav.new_page(device_scale_factor=1.6)
        o.goto(html.as_uri())
        o.evaluate("document.fonts.ready")
        manque = o.evaluate("[...document.fonts].filter(f => f.status === 'error').map(f => f.family)")
        assert not manque, f"polices introuvables : {manque}"
        codes = re.findall(r"\b[DITX]\d{1,2}\b", o.inner_text("body"))
        assert not codes, f"{langue} : des codes du kit papier se voient a l'ecran : {codes}"
        trop = o.evaluate(TENIR)
        assert not trop, f"{langue} : ces pages debordent, leur fin est coupee : {trop}"
        for id, (n, selecteur) in DECOUPE.items():
            page = o.locator("section.page").nth(n)
            if selecteur:
                assert page.locator(selecteur).count() == 1, f"{langue} {id} : il faut un seul bloc {selecteur}"
            cible = page.locator(selecteur) if selecteur else page
            cible.screenshot(path=str(sortie / f"{id}.jpg"), type="jpeg", quality=82, animations="disabled")
            print(f"{langue}/{id}.jpg, {(sortie / f'{id}.jpg').stat().st_size // 1024} Ko")
        for id in (f"I{n}" for n in range(1, 13)):
            o.evaluate("svg => document.body.innerHTML = svg", f'<div style="width:500px">{indice(id, langue)}</div>')
            o.evaluate("document.fonts.ready")
            o.locator("svg").screenshot(path=str(sortie / f"{id}.jpg"), type="jpeg", quality=85)
            print(f"{langue}/{id}.jpg, {(sortie / f'{id}.jpg').stat().st_size // 1024} Ko")
        o.close()
    finally:
        html.unlink()


if __name__ == "__main__":
    main(*sys.argv[1:])
