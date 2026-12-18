# python table.py : la table de travail vue d'en haut, sous la lampe. Les fenetres du jeu y sont posees (jeu/public/img/table.webp).
import os
import numpy as np
from PIL import Image
import styles

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, "..", "..", "jeu", "public", "img", "table.webp")
L, H = 480, 270


def main():
    hasard = np.random.default_rng(39)
    y, x = np.mgrid[0:H, 0:L].astype(float)
    # La lampe est en haut, un peu a gauche : le bord de la table reste dans le noir.
    lumiere = np.exp(-(((x - 232) / 210) ** 2 + ((y - 112) / 128) ** 2) * 1.15)
    # Le bois : des lattes couchees, chacune son ton et son fil.
    latte = (y // 45).astype(int)
    ton = hasard.uniform(-0.05, 0.05, 7)[latte]
    phase = hasard.uniform(0, 60, 7)[latte]
    fil = np.sin((y + 5 * np.sin((x + phase * 9) / 70) + 2 * np.sin((x + phase * 3) / 23)) * 1.15 + phase)
    joint = np.where(y % 45 < 1.2, -0.18, 0)
    bois = 0.4 + ton + 0.028 * fil + joint
    # Deux vieux ronds de tasse.
    for cx, cy, r in ((66, 58, 21), (431, 214, 24)):
        d = np.hypot(x - cx, y - cy)
        bois += np.where(np.abs(d - r) < 1.6, -0.16, 0)
    gris = np.clip(bois * lumiere + hasard.normal(0, 0.012, (H, L)), 0, 1)
    image = Image.fromarray((np.stack([gris] * 3, -1) * 255).astype("uint8"))
    tampon = os.path.join(ICI, "encre", "table.png")
    image.save(tampon)
    styles.pixel(tampon, tampon, (L, H), 0.02, 0.8, 0.9)
    Image.open(tampon).convert("RGB").save(SORTIE, lossless=True)
    os.remove(tampon)


main()
