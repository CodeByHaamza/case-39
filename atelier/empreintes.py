"""Les empreintes de l'affaire 2 : un pouce par personne, et les traces qu'on releve a la poudre.

Chaque pouce a son dessin : les cretes suivent un champ de directions (Sherlock et Monro : des boucles et des deltas),
et poussent toutes seules d'un bruit filtre dans ce sens. C'est ce qui donne de vraies fourches et de vrais arrets.
La trace laissee sur un objet est le meme pouce, incomplet et sali. Elle est droite et a la meme taille que sur la fiche :
dans le jeu, la fiche se pose sur la moitie de la trace, et les cretes se rejoignent si c'est le bon pouce.
"""
from functools import lru_cache

import numpy as np
from PIL import Image, ImageFilter

L, H = 360, 460
PAS = 9.2  # d'une crete a l'autre, en pixels

# Les boucles et les deltas de chaque pouce, en parts de l'image, et ses cicatrices (de, vers, largeur).
POUCES = {
    "gus": dict(graine=11, boucles=[(.40, .46), (.60, .54)], deltas=[(.06, .86), (.94, .80)], cicatrices=[]),
    "nora": dict(graine=23, boucles=[(.53, .42)], deltas=[(.10, .78)], cicatrices=[]),
    "otis": dict(graine=37, boucles=[], deltas=[], cicatrices=[((.24, .70), (.50, .58), 5)]),
    "jo": dict(graine=41, boucles=[(.50, .40)], deltas=[(.13, .74)], cicatrices=[((.30, .30), (.74, .52), 6)]),
    "finch": dict(graine=59, boucles=[(.5, .40), (.5, .56)], deltas=[(.05, .84), (.95, .84)], cicatrices=[]),
}


def _directions(p):
    y, x = np.mgrid[0:H, 0:L] / np.array([H, L])[:, None, None]
    if not p["boucles"]:
        # Une arche : les cretes montent au milieu comme une tente.
        bosse = 1.25 * np.exp(-((y - .56) / .3) ** 2)
        return np.arctan(bosse * np.sin((x - .5) * 2 * np.pi) * np.exp(-((x - .5) / .34) ** 2) * 1.6)
    angle = np.zeros((H, L))
    for bx, by in p["boucles"]:
        angle += np.arctan2(y - by, (x - bx) * L / H)
    for dx, dy in p["deltas"]:
        angle -= np.arctan2(y - dy, (x - dx) * L / H)
    return angle / 2


@lru_cache
def cretes(qui):
    """Les cretes du pouce, de 0 (creux) a 1 (crete)."""
    p = POUCES[qui]
    hasard = np.random.default_rng(p["graine"])
    t = _directions(p) % np.pi
    n = 24
    ky, kx = np.fft.fftfreq(H)[:, None], np.fft.fftfreq(L)[None, :]
    filtres = []
    for i in range(n):
        a = i * np.pi / n + np.pi / 2
        u, v = kx * np.cos(a) + ky * np.sin(a), -kx * np.sin(a) + ky * np.cos(a)
        filtres.append(np.exp(-((np.abs(u) - 1 / PAS) ** 2) / (2 * .016 ** 2) - v ** 2 / (2 * .03 ** 2)))
    pos = t / np.pi * n
    bas, part = np.floor(pos).astype(int) % n, pos - np.floor(pos)
    im = hasard.normal(size=(H, L))
    for _ in range(46):
        f = np.fft.fft2(im)
        rendus = np.stack([np.fft.ifft2(f * g).real for g in filtres])
        a = np.take_along_axis(rendus, bas[None], 0)[0]
        b = np.take_along_axis(rendus, ((bas + 1) % n)[None], 0)[0]
        im = np.tanh((a * (1 - part) + b * part) * 3.2 / (np.abs(a).mean() + 1e-9) * .5)
    y, x = np.mgrid[0:H, 0:L]
    pleine = (im + 1) / 2
    # Les pores, et la peau qui n'appuie pas partout pareil.
    grain = np.asarray(Image.fromarray((hasard.random((H // 3, L // 3)) * 255).astype("uint8")).resize((L, H), Image.BICUBIC)) / 255
    pleine = np.clip(pleine * 1.15 - .28 * (grain > .72) - .1 * grain, 0, 1)
    for (ax, ay), (bx, by), large in p["cicatrices"]:
        ax, bx, ay, by = ax * L, bx * L, ay * H, by * H
        k = np.clip(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1)
        loin = np.hypot(x - ax - k * (bx - ax), y - ay - k * (by - ay))
        pleine = pleine * np.clip((loin - large * .5) / 2.5, 0, 1)
    return pleine


def bord(flou=.06, haut=.5):
    """Le contour du doigt : un ovale, un peu plus large en bas."""
    y, x = np.mgrid[0:H, 0:L] / np.array([H, L])[:, None, None]
    r = np.hypot((x - .5) / (.45 + .03 * (y - .5)), (y - haut) / .47)
    return np.clip((1 - r) / flou, 0, 1)


def encre(qui):
    """Le pouce a l'encre, pour la fiche : une image noire, transparente entre les cretes."""
    a = np.clip((cretes(qui) * bord() - .42) * 5, 0, 1)
    im = np.zeros((H, L, 4), "uint8")
    im[..., :3] = (18, 15, 16)
    im[..., 3] = a * 235
    return Image.fromarray(im)


COTE = 720
# La taille d'un pouce dans ces images, la meme pour la trace et pour la fiche.
GRAND = (round(L * 1.34), round(H * 1.34))
COIN = ((COTE - GRAND[0]) // 2, (COTE - GRAND[1]) // 2)

# Chaque objet : son metal, l'angle du ruban sur sa carte, ce qu'il manque, et un peu de salete.
TRACES = {
    "I4": dict(qui="finch", angle=-24, metal="argent", manque=[(.10, .95, .24), (.97, .12, .18)]),
    "I5": dict(qui="nora", angle=17, metal="acier", manque=[(.94, .92, .28), (.02, .28, .12)]),
    "I9": dict(qui="gus", angle=-9, metal="tole", manque=[(.06, .10, .22), (.92, .96, .22)]),
}


def _metal(nom, hasard):
    y, x = np.mgrid[0:COTE, 0:COTE] / COTE
    stries = np.asarray(Image.fromarray((hasard.random((COTE, 24)) * 255).astype("uint8")).resize((COTE, COTE), Image.BICUBIC)) / 255
    if nom == "argent":
        f = .34 + .26 * np.exp(-((x - .22) / .16) ** 2) + .12 * np.exp(-((x - .86) / .07) ** 2) + .05 * stries
    elif nom == "acier":
        f = .17 + .13 * np.exp(-((y - .16) / .1) ** 2) + .05 * stries.T
    else:
        f = .24 + .05 * stries + .05 * (y > .93) + .07 * hasard.random((COTE, COTE))
    for _ in range(22):  # des rayures
        a, b, c = hasard.random(3)
        f = f + .07 * np.exp(-(((x - a) * np.cos(c * 6) + (y - b) * np.sin(c * 6)) * 900) ** 2) * (np.hypot(x - a, y - b) < .16)
    return f


def trace(objet, poudre=True):
    """L'objet de pres. `poudre` : la trace, blanche sur le metal ; sans elle, on ne voit presque rien."""
    o = TRACES[objet]
    hasard = np.random.default_rng(POUCES[o["qui"]]["graine"] * 7)
    fond = _metal(o["metal"], hasard)
    k = cretes(o["qui"]) * bord(.16)
    y, x = np.mgrid[0:H, 0:L] / np.array([H, L])[:, None, None]
    for mx, my, r in o["manque"]:
        k = k * np.clip((np.hypot(x - mx, (y - my) * H / L) - r * .7) / (r * .5), 0, 1)
    tache = np.asarray(Image.fromarray((hasard.random((9, 7)) * 255).astype("uint8")).resize((L, H), Image.BICUBIC)) / 255
    k = k * np.clip(.35 + 1.1 * tache, 0, 1)
    doigt = Image.fromarray((np.clip((k - .26) * 2.6, 0, 1) * 255).astype("uint8"))
    toile = Image.new("L", (COTE, COTE))
    toile.paste(doigt.resize(GRAND, Image.LANCZOS), COIN)
    m = np.asarray(toile) / 255
    if poudre:
        poussiere = hasard.random((COTE, COTE))
        autour = np.asarray(toile.filter(ImageFilter.GaussianBlur(26))) / 255
        f = fond * (1 - m * .9) + m * .94 + (poussiere > .988) * .4 * (.15 + autour)
    else:
        f = fond + m * .035
    g = np.clip(f, 0, 1)[..., None]
    return Image.fromarray((g * np.array([255, 248, 236])).astype("uint8"))


def fiche(qui):
    """Le pouce de quelqu'un, a l'encre sur du papier : meme cadre, meme taille que la trace."""
    papier = Image.new("RGBA", (COTE, COTE), (239, 230, 208, 255))
    papier.alpha_composite(encre(qui).resize(GRAND, Image.LANCZOS), COIN)
    return papier.convert("RGB")


def relevee(objet):
    """L'empreinte une fois relevee : le ruban colle sur un carton, et un cercle au crayon rouge."""
    from PIL import ImageDraw
    o = TRACES[objet]
    carton = Image.new("RGB", (1000, 600), (12, 11, 10))
    papier = Image.new("RGBA", (760, 520), (239, 230, 208, 255))
    e = encre(o["qui"]).resize((330, 422), Image.LANCZOS).rotate(o["angle"] / 2, Image.BICUBIC, expand=True)
    papier.alpha_composite(e, ((760 - e.width) // 2, (520 - e.height) // 2))
    papier = papier.convert("RGB")
    r = ImageDraw.Draw(papier, "RGBA")
    r.rectangle((150, 20, 610, 500), fill=(255, 252, 236, 46), outline=(120, 110, 90, 90))
    for i in range(3):
        r.arc((300 - i * 2, 130 - i, 470 + i, 320 + i * 2), 12 + i * 9, 352 + i * 12, fill=(179, 18, 29, 230), width=5)
    papier = papier.convert("RGBA").rotate(-3, Image.BICUBIC, expand=True)
    carton.paste(papier, ((1000 - papier.width) // 2, (600 - papier.height) // 2), papier)
    return carton
