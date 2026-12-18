# python voitures.py [--essai dossier] : les voitures de la poursuite, depuis lieux.html#voitures (c'est le meme taxi que dans le depot).
# Une planche dans jeu/public/img/voitures.png : une ligne par voiture, une colonne par distance. Les tailles sont dans jeu/src/ecran/route.ts.
import base64, io, os, sys
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
import lieux, styles

TON = (0.03, 0.72, 0.75)


def lire(d):
    return Image.open(io.BytesIO(base64.b64decode(d.split(",")[1])))


def main(args):
    essai = args[args.index("--essai") + 1] if "--essai" in args else None
    with sync_playwright() as p:
        b = p.chromium.launch(args=lieux.PUCES)
        page = b.new_page(viewport=dict(width=1920, height=1080))
        page.on("pageerror", lambda e: None if "fini" in str(e) else print("!!", e))
        page.goto("file:///" + os.path.join(lieux.ICI, "lieux.html").replace("\\", "/") + "#voitures")
        page.wait_for_function("document.title=='pret'", timeout=280_000)
        voitures = page.evaluate("voitures")
        b.close()
    lignes = max(v["ligne"] for v in voitures) + 1
    haut = max(v["h"] for v in voitures)
    larges = [v["l"] for v in voitures if v["ligne"] == 0]
    planche = Image.new("RGBA", (sum(larges), lignes * haut))
    tampon = os.path.join(essai or os.environ.get("TEMP", "/tmp"), "voiture.png")
    for v in voitures:
        t = (v["l"], v["h"])
        fond = Image.new("RGBA", lire(v["image"]).size, "#000")
        fond.alpha_composite(lire(v["image"]).convert("RGBA"))
        fond.convert("RGB").save(tampon)
        styles.pixel(tampon, tampon, t, *TON)
        plein = np.asarray(lire(v["masque"]).convert("L").resize(t, Image.BOX)) > 120
        im = np.dstack([np.asarray(Image.open(tampon).convert("RGB")), plein * 255]).astype("uint8")
        im[~plein] = 0
        planche.paste(Image.fromarray(im), (sum(larges[: v["colonne"]]), v["ligne"] * haut))
    print("largeurs", larges, "hauteurs", [v["h"] for v in voitures if v["ligne"] == 0], "planche", planche.size)
    if essai:
        g = Image.new("RGB", planche.size, "#55505a")
        g.paste(planche, (0, 0), planche)
        g.resize((g.width * 2, g.height * 2), 0).save(os.path.join(essai, "voitures-apercu.png"))
    else:
        planche.quantize(64, method=2, dither=0).save(os.path.join(lieux.JEU, "public", "img", "voitures.png"), optimize=True)


if __name__ == "__main__":
    main(sys.argv[1:])
