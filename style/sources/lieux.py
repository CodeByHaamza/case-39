# python lieux.py [--essai dossier] [salle loge bureau regie cabinet scene couloir cellule cimetiere] : les decors du jeu, depuis lieux.html
# Chaque lieu donne deux images de meme taille : le decor, et ce qui passe devant l'inspecteur (le reste est transparent).
# La salle, la loge, le bureau et le cabinet de l'inspecteur vont dans jeu/public/img/. La regie va dans jeu/documents/ : le serveur ne la donne
# qu'une fois la porte ouverte. Les quatre derniers ne se marchent pas : ce sont les plans de la fin. --essai ecrit ailleurs, avec un apercu agrandi, sans toucher au jeu.
import base64, io, os, sys
import numpy as np
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
import styles

ICI = os.path.dirname(os.path.abspath(__file__))
JEU = os.path.join(ICI, "..", "..", "jeu")
DEUX = ("garage", "standard", "diner", "compta", "box")
TROIS = ("salon", "cuisine", "chambre", "soupente", "anders")
OU = {"salle": "public/img", "loge": "public/img", "bureau": "public/img", "regie": "documents", "cabinet": "public/img", **{x: "public/img" for x in ("scene", "couloir", "cellule", "cimetiere", "rue", "pont", "table")}, **{x: "documents/2" for x in DEUX}, **{x: "documents/3" for x in TROIS}}
# Le plus sombre, le plus clair et la courbe : chaque lieu a sa lumiere.
TONS = {"salle": (0.01, 0.66, 0.66), "loge": (0.01, 0.7, 0.72), "bureau": (0.01, 0.66, 0.66), "regie": (0.01, 0.7, 0.7), "cabinet": (0.01, 0.66, 0.68),
        "scene": (0.01, 0.68, 0.7), "couloir": (0.01, 0.7, 0.7), "cellule": (0.01, 0.62, 0.7), "cimetiere": (0.01, 0.8, 0.85),
        "garage": (0.01, 0.66, 0.66), "standard": (0.01, 0.68, 0.68), "diner": (0.01, 0.8, 0.8), "compta": (0.01, 0.68, 0.68), "box": (0.01, 0.62, 0.66), "rue": (0.01, 0.85, 0.85), "pont": (0.01, 0.8, 0.8),
        "salon": (0.01, 0.66, 0.66), "cuisine": (0.01, 0.8, 0.8), "chambre": (0.01, 0.66, 0.68), "soupente": (0.01, 0.66, 0.68), "anders": (0.01, 0.66, 0.68), "table": (0.01, 0.68, 0.7)}

PUCES = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"]


def rendre(page, lieu):
    page.goto("about:blank")
    page.goto("file:///" + os.path.join(ICI, "lieux.html").replace("\\", "/") + "#" + lieu)
    page.wait_for_function("document.title=='pret'", timeout=280_000)
    passes = {n: Image.open(io.BytesIO(base64.b64decode(d.split(",")[1]))).convert("RGB") for n, d in page.evaluate("passes").items()}
    return passes, page.evaluate("zones")["couches"]


def en_pixels(scene, taille, tons, tampon):
    scene.save(tampon)
    styles.pixel(tampon, tampon, taille, *tons)
    return Image.open(tampon).convert("RGB").copy()


def main(args):
    essai = None
    if "--essai" in args:
        i = args.index("--essai")
        essai = args[i + 1]
        args = args[:i] + args[i + 2 :]
        os.makedirs(essai, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(args=PUCES)
        page = b.new_page(viewport=dict(width=1920, height=1080))
        page.on("pageerror", lambda e: print("!!", e))
        page.on("console", lambda m: print(">", m.text[:200]) if m.type == "error" else None)
        for lieu in args or OU:
            passes, couches = rendre(page, lieu)
            taille = (passes["scene"].width // 5, 216)
            dossier = essai or os.path.join(JEU, OU[lieu])
            decor = en_pixels(passes["scene"], taille, TONS[lieu], os.path.join(essai or os.environ.get("TEMP", "/tmp"), f"lieu-{lieu}.png"))
            decor.save(os.path.join(dossier, f"lieu-{lieu}.webp"), lossless=True, method=6)
            alpha = np.zeros((216, taille[0]), bool)
            # Du plus proche au plus loin : un pixel n'appartient qu'a ce qui est devant.
            for nom, y in sorted(couches.items(), key=lambda c: -c[1]):
                a = (np.asarray(passes["c-" + nom].convert("L").resize(taille, Image.BOX)) > 110) & ~alpha
                ys, xs = np.nonzero(a)
                print(f"{lieu} {nom}: zone [{xs.min()}, {ys.min()}, {xs.max() - xs.min() + 1}, {ys.max() - ys.min() + 1}], pied {y}")
                alpha |= a
            devant = Image.fromarray(np.dstack([np.asarray(decor) * alpha[..., None], alpha * 255]).astype("uint8"))
            devant.save(os.path.join(dossier, f"lieu-{lieu}-devant.webp"), lossless=True, method=6)
            if essai:
                g = decor.resize((taille[0] * 3, 648), 0)
                d = ImageDraw.Draw(g)
                for x in range(0, taille[0], 20):
                    d.line([(x * 3, 0), (x * 3, 6 if x % 100 else 18)], fill="#ff0")
                for y in range(0, 216, 20):
                    d.line([(0, y * 3), (6 if y % 100 else 18, y * 3)], fill="#ff0")
                g.save(os.path.join(essai, f"{lieu}-apercu.png"))
        b.close()


if __name__ == "__main__":
    main(sys.argv[1:])
