"""Le tampon du dossier, une fois l'affaire close : OPEN devient CLOSED.

Lit le bureau (jeu/public/img/bureau.webp), efface les lettres du tampon et ecrit les nouvelles
dans le meme biais. Sort un morceau d'image, que l'ecran pose par-dessus : jeu/public/img/clos.webp.

    python atelier/tampon.py
"""
from pathlib import Path

from PIL import Image

IMG = Path(__file__).resolve().parent.parent / "jeu/public/img"
# Le cadre du tampon, dans l'image de 480 par 270. Les memes nombres placent le morceau : voir .clos, dans bureau.module.css.
X, Y, L, H = 222, 138, 66, 32
# Le biais : de combien il monte par pixel vers la droite, et de combien il se couche par pixel vers le bas.
MONTE, COUCHE = 0.18, 0.25

LETTRES = {
    "C": [".####.", "##..##", "##....", "##....", "##....", "##....", "##....", "##..##", ".####."],
    "L": ["##....", "##....", "##....", "##....", "##....", "##....", "##....", "##....", "######"],
    "O": [".####.", "##..##", "##..##", "##..##", "##..##", "##..##", "##..##", "##..##", ".####."],
    "S": [".####.", "##..##", "##....", "##....", ".####.", "....##", "....##", "##..##", ".####."],
    "E": ["######", "##....", "##....", "##....", "#####.", "##....", "##....", "##....", "######"],
    "D": ["#####.", "##..##", "##..##", "##..##", "##..##", "##..##", "##..##", "##..##", "#####."],
}


def rouge(p):
    return p[0] > 200 and p[1] < 130


def effacer(im):
    """Le papier reprend sa trame la ou etaient les lettres : elle se repete tous les huit pixels."""
    px = im.load()
    # Les lettres seulement : le cadre du tampon reste.
    dedans = lambda x, y: 3 < y - 150 + (x - 224) * MONTE < 13
    lettres = [(x, y) for x in range(234, 276) for y in range(138, 168) if dedans(x, y) and rouge(px[x, y])]
    vides = set(lettres)
    for x, y in lettres:
        px[x, y] = next(
            px[x + dx, y + dy]
            for dx, dy in [(0, 8), (0, -8), (8, 0), (-8, 0), (16, 0), (-16, 0), (24, 0), (-24, 0), (32, 0)]
            if (x + dx, y + dy) not in vides and not rouge(px[x + dx, y + dy])
        )


def ecrire(im, mot, x0, y0, encre):
    px = im.load()
    for n, lettre in enumerate(mot):
        for v, ligne in enumerate(LETTRES[lettre]):
            for c, point in enumerate(ligne):
                u = n * 8 + c
                if point == "#":
                    px[x0 + u + round(v * COUCHE), y0 + v - round(u * MONTE)] = encre


def main():
    im = Image.open(IMG / "bureau.webp").convert("RGB")
    encre = im.getpixel((224, 151))
    assert rouge(encre), "le tampon n'est plus la : le dessin du bureau a change"
    effacer(im)
    ecrire(im, "CLOSED", 230, 153, encre)
    im.crop((X, Y, X + L, Y + H)).save(IMG / "clos.webp", lossless=True, method=6)


if __name__ == "__main__":
    main()
