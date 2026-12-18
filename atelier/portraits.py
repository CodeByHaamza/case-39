"""Les portraits du jeu a l'ecran : chaque visage, ses humeurs, bouche fermee et ouverte, en entier et sans fond.

    python atelier/portraits.py            # tout le monde
    python atelier/portraits.py nora otis   # seulement ceux-la

Les dessins debordent de la toile de 1000 (les epaules de Victor, le manteau de l'inspecteur) :
on exporte donc de -100 a 1100, pour ne rien couper. C'est l'ecran qui cadre, d'apres la place
des yeux : voir CADRES dans jeu/src/ecran/cadres.ts.
"""
import io
import sys
from pathlib import Path

from PIL import Image

from visages import temoin, visage

SORTIE = Path(__file__).parent.parent / "jeu" / "public" / "img"
LETTRE = {"inspecteur": "i", "arthur": "a", "clara": "c", "victor": "v", "miles": "m", "sam": "s",
          "gus": "g", "nora": "n", "otis": "o", "jo": "j", "finch": "f", "diner": "w",
          "erik": "e", "rose": "r", "ingrid": "d", "gunnar": "u", "nils": "l", "cuisine": "p"}
# Ils sont morts : ils n'ont plus qu'un visage.
MORTS = {"arthur", "gus", "erik"}
TOILE, COTE = "-100 0 1200 1200", 960


def main(seuls):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        nav = p.chromium.launch(channel="chromium")
        g = nav.new_page(viewport={"width": COTE, "height": COTE}, device_scale_factor=2)

        def rendre(svg, l, h, fichier):
            g.set_content(f'<style>body{{margin:0}}svg{{display:block;width:{l}px;height:{h}px}}</style>{svg}')
            im = Image.open(io.BytesIO(g.locator("svg").first.screenshot(omit_background=True)))
            im.resize((l, h), Image.LANCZOS).save(SORTIE / fichier, quality=86, method=6)
            print(fichier, (SORTIE / fichier).stat().st_size // 1024, "Ko")

        for qui, q in LETTRE.items():
            if seuls and qui not in seuls:
                continue
            # a calme, b les yeux fermes, d trouble ; et les memes la bouche ouverte : c, bc, dc.
            for e in ("a",) if qui in MORTS else ("a", "b", "d", "c", "bc", "dc"):
                rendre(visage(qui, e, TOILE, fond=""), COTE, COTE, f"p-{q}-{e}.webp")
        for qui in () if seuls else ("perrin", "salle"):
            rendre(temoin(qui), 824, 304, f"t-{qui}.webp")
        nav.close()


if __name__ == "__main__":
    main(sys.argv[1:])
