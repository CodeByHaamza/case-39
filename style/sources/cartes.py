# python cartes.py [--essai dossier] depot... : les cartes vues de haut, depuis cartes.html
# Deux images de 480 x 270 par carte, eteinte et allumee, dans jeu/public/img/carte-<nom>-{0,1}.webp. Et les zones, a recopier dans jeu/src/ecran/zones.ts.
import base64, io, json, os, sys
from PIL import Image
from playwright.sync_api import sync_playwright
import lieux, styles

IMG = os.path.join(lieux.JEU, "public", "img")


def main(args):
    essai = None
    if "--essai" in args:
        i = args.index("--essai")
        essai, args = args[i + 1], args[:i] + args[i + 2 :]
    with sync_playwright() as p:
        b = p.chromium.launch(args=lieux.PUCES)
        page = b.new_page(viewport=dict(width=1920, height=1080))
        page.on("pageerror", lambda e: print("!!", e))
        for nom in args or ["depot", "appart"]:
            page.goto("about:blank")
            page.goto("file:///" + os.path.join(lieux.ICI, "cartes.html").replace("\\", "/") + "#" + nom)
            page.wait_for_function("document.title=='pret'", timeout=280_000)
            for k, d in page.evaluate("passes").items():
                tampon = os.path.join(essai or os.environ.get("TEMP", "/tmp"), f"carte-{nom}-{k}.png")
                Image.open(io.BytesIO(base64.b64decode(d.split(",")[1]))).convert("RGB").save(tampon)
                styles.pixel(tampon, tampon, (480, 270), *TONS[k])
                im = Image.open(tampon).convert("RGB")
                if essai:
                    im.resize((1440, 810), 0).save(tampon)
                else:
                    im.save(os.path.join(IMG, f"carte-{nom}-{int(k == 'allumee')}.webp"), lossless=True, method=6)
            for n, z in page.evaluate("zones").items():
                print(n, json.dumps(z))
        b.close()


# Les memes que celles du club (rendre2.py).
TONS = {"eteinte": (0.0, 0.8, 0.85), "allumee": (0.0, 0.8, 0.85)}

if __name__ == "__main__":
    main(sys.argv[1:])
