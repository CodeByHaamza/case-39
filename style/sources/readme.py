"""
Les images animees du README (.github/readme/) : l'enseigne sous la pluie, la machine a ecrire,
les impacts de balle, les pieces a conviction, le vinyle, les etiquettes et la derniere rue.

    python -X utf8 style/sources/readme.py

Tout est dans chaque SVG, polices et dessins compris : GitHub ne charge rien d'ailleurs.
Sans les mouvements (reglage du systeme), chaque image est deja entiere et immobile.
Les photos des pieces viennent de .github/readme/photos/ : des captures du jeu, en anglais.
"""

import base64
import io
import math
import random
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from PIL import Image

RACINE = Path(__file__).resolve().parents[2]
IMG = RACINE / "jeu/public/img"
POLICES = RACINE / "atelier/polices"
SORTIE = RACINE / ".github/readme"

NOIR, ENCRE, ARDOISE, PIERRE, CENDRE, OS, PAPIER = (
    "#0c0b10", "#1f1d27", "#3b3844", "#66616a", "#9d978f", "#d3cbb9", "#f6efdc",
)
SANG, ROUGE, NEON = "#8f0c1e", "#e0142a", "#ff4a52"

# Ce qui se tape sous l'enseigne, trois phrases par langue, l'une apres l'autre.
PHRASES = {
    "en": [
        "The rain is still beating on this city.",
        "It's 1934. The coffee is cold, and somebody is lying.",
        "Your name is on the door, inspector. Come in.",
    ],
    "fr": [
        "La pluie frappe encore sur cette ville.",
        "On est en 1934. Le café est froid, et quelqu'un ment.",
        "Ton nom est sur la porte, inspecteur. Entre.",
    ],
    "es": [
        "La lluvia sigue golpeando esta ciudad.",
        "Es 1934. El café está frío, y alguien miente.",
        "Tu nombre está en la puerta, inspector. Pasa.",
    ],
    "de": [
        "Der Regen hämmert noch immer auf diese Stadt.",
        "Es ist 1934. Der Kaffee ist kalt, und jemand lügt.",
        "Dein Name steht an der Tür, Inspektor. Komm rein.",
    ],
    "it": [
        "La pioggia batte ancora su questa città.",
        "È il 1934. Il caffè è freddo, e qualcuno mente.",
        "Il tuo nome è sulla porta, ispettore. Entra.",
    ],
    "pt": [
        "A chuva ainda castiga esta cidade.",
        "É 1934. O café esfriou, e alguém está mentindo.",
        "Seu nome está na porta, inspetor. Entre.",
    ],
}
OUTILS = ["TypeScript", "Next.js", "React", "React Flow", "Python", "Playwright", "Vitest", "Docker", "Neo4j"]
PIECES = ["bureau", "club", "interrogatoire", "tableau", "taxis", "appartement"]


def police(fichier: str, nom: str, texte: str) -> str:
    """Une police reduite aux lettres qu'on ecrit, dans la feuille de style."""
    f = TTFont(POLICES / fichier)
    o = subset.Options(flavor="woff2", layout_features=["kern"], desubroutinize=True)
    s = subset.Subsetter(o)
    s.populate(text=texte)
    s.subset(f)
    f.flavor = "woff2"
    b = io.BytesIO()
    f.save(b)
    return f"@font-face{{font-family:{nom};src:url(data:font/woff2;base64,{base64.b64encode(b.getvalue()).decode()})}}"


def png(im: Image.Image, couleurs=24) -> str:
    """Un dessin en pixels, avec juste les couleurs qu'il lui faut."""
    if im.mode == "RGBA":
        im = im.quantize(couleurs, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    else:
        im = im.convert("RGB").quantize(couleurs, dither=Image.Dither.NONE)
    b = io.BytesIO()
    im.save(b, "PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()


def jpeg(im: Image.Image, qualite=82) -> str:
    b = io.BytesIO()
    im.convert("RGB").save(b, "JPEG", quality=qualite, optimize=True, progressive=True)
    return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()


def ecrire(nom: str, l: float, h: float, style: str, corps: str, titre: str) -> None:
    """Un SVG. `titre` est ce qu'un lecteur d'ecran dirait, si l'image etait seule."""
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {l:g} {h:g}" width="{l:g}" height="{h:g}" role="img">'
        f"<title>{titre}</title><style>{style}@media (prefers-reduced-motion:reduce){{*{{animation:none!important}}}}</style>{corps}</svg>\n"
    )
    f = SORTIE / f"{nom}.svg"
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(svg, encoding="utf8", newline="\n")
    print(f"{f.relative_to(RACINE).as_posix():46} {len(svg) / 1024:6.0f} Ko")


def pluie(l: int, h: int, graine: int, combien: int, longueur: int, couleur: str) -> str:
    """Un carre de pluie, qui se repete : il descend de sa propre hauteur, puis recommence."""
    r = random.Random(graine)
    traits = []
    for _ in range(combien):
        x, y = r.randint(0, l), r.randint(0, h)
        n = r.randint(longueur // 2, longueur)
        for dy in (-h, 0, h):
            for dx in (-l, 0, l):
                if -n <= y + dy <= h + n and -n <= x + dx <= l + n:
                    traits.append(f"M{x + dx} {y + dy}l{-n / 5:.1f} {n}")
    return f'<path d="{"".join(traits)}" stroke="{couleur}" fill="none"/>'


# --- L'enseigne -------------------------------------------------------------------------------


def lettres_decoupees(mot: str, x: float, y: float, corps: float) -> str:
    """Le nom du jeu, en lettres decoupees dans le journal : les memes papiers que dans le jeu."""
    anton = TTFont(POLICES / "Anton-Regular.ttf")
    cmap, hmtx, upm = anton.getBestCmap(), anton["hmtx"], anton["head"].unitsPerEm
    r, sortie, rang = random.Random(39), [], 0
    for c in mot:
        if c == " ":
            x += corps * 0.28
            continue
        large = hmtx[cmap[ord(c)]][0] / upm * corps
        cote, haut = large + corps * 0.26, corps * 1.2
        rang += 1
        fond, encre, bord = (PAPIER, NOIR, "none")
        if rang % 3 == 0:
            fond, encre, bord = NOIR, PAPIER, PAPIER
        if rang % 4 == 1:
            fond, encre, bord = ROUGE, "#fff", "none"
        a = [-4, 3, -2, 5, -3, 2][rang % 6]
        sortie.append(
            f'<g transform="translate({x + cote / 2:.1f} {y + r.uniform(-3, 3):.1f}) rotate({a})">'
            f'<g class="colle" style="animation-delay:{0.25 + rang * 0.22:.2f}s">'
            f'<rect x="{-cote / 2:.1f}" y="{-haut / 2:.1f}" width="{cote:.1f}" height="{haut:.1f}" fill="{fond}" stroke="{bord}" stroke-width="4"/>'
            f'<text y="{corps * 0.43:.1f}" text-anchor="middle" font-size="{corps:g}" fill="{encre}">{c}</text></g></g>'
        )
        x += cote + corps * 0.06
    return f'<g font-family="Anton">{"".join(sortie)}</g>'


def enseigne() -> None:
    k, haut, bas = 1200 / 384, 4, 206  # Une bande du decor : le ciel et le caniveau restent dehors.
    ruelle = Image.open(IMG / "ruelle.webp").convert("RGB").crop((0, haut, 384, bas))
    marche = Image.open(IMG / "inspecteur.png").convert("RGBA").crop((0, 0, 440, 100))
    h = round((bas - haut) * k)
    # Il entre a gauche, s'arrete sous la lampe, fume, et repart. Les pieds avancent de 4,6 pixels par image.
    style = (
        police("Anton-Regular.ttf", "Anton", "CASE 39")
        + """
image{image-rendering:pixelated}
.colle{animation:colle .28s cubic-bezier(.2,1.5,.4,1) both}
@keyframes colle{from{opacity:0;transform:scale(1.9) rotate(9deg)}}
.va{transform:translateX(168px);animation:va 18s linear infinite}
@keyframes va{0%{transform:translateX(-46px)}32%,66%{transform:translateX(168px)}98%,100%{transform:translateX(386px)}}
.debout{animation:debout 18s step-end infinite}
@keyframes debout{0%{opacity:0}32%{opacity:1}66%{opacity:0}}
.marche{opacity:0;animation:marche 18s step-end infinite}
@keyframes marche{0%{opacity:1}32%{opacity:0}66%{opacity:1}}
.pas{animation:pas .9s steps(8) infinite}
@keyframes pas{to{transform:translateX(-352px)}}
.braise{animation:braise 4.5s ease-in-out infinite}
@keyframes braise{0%,70%,100%{opacity:.25}80%{opacity:1}}
.neon{animation:neon 9s infinite}
@keyframes neon{0%,61%,64%,100%{opacity:1}62%,63%{opacity:.25}}
.eteint{opacity:0;animation:eteint 9s infinite}
@keyframes eteint{0%,61%,64%,100%{opacity:0}62%,63%{opacity:.62}}
.p1{animation:p1 .62s linear infinite}@keyframes p1{to{transform:translate(-19.2px,96px)}}
.p2{animation:p2 .9s linear infinite}@keyframes p2{to{transform:translate(-19.2px,96px)}}
.eclair{opacity:0;animation:eclair 18s linear infinite}
@keyframes eclair{0%,47.8%,50.5%,100%{opacity:0}48%{opacity:.5}}
"""
    )
    tuile = lambda n, g, c, t, o: (  # noqa: E731
        f'<g class="p{n}" opacity="{o}"><g id="t{n}">{pluie(96, 96, g, c, t, PAPIER)}</g>'
        + "".join(
            f'<use href="#t{n}" x="{x}" y="{y}"/>' for x in range(0, 480, 96) for y in range(-96, 192, 96) if (x, y) != (0, 0)
        )
        + "</g>"
    )
    ecrire(
        "banner",
        1200,
        h,
        style,
        f'<defs><clipPath id="c"><rect width="384" height="{bas - haut}"/></clipPath>'
        f'<clipPath id="s"><rect width="44" height="100"/></clipPath>'
        f'<radialGradient id="r"><stop stop-color="{NEON}" stop-opacity=".55"/><stop offset="1" stop-color="{NEON}" stop-opacity="0"/></radialGradient>'
        '<linearGradient id="v" x2="1" y2="0"><stop stop-color="#000" stop-opacity=".72"/><stop offset=".62" stop-color="#000" stop-opacity="0"/></linearGradient>'
        '<linearGradient id="b" x2="0" y2="1"><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".8"/></linearGradient></defs>'
        f'<g transform="scale({k})" clip-path="url(#c)">'
        f'<image href="{png(ruelle, 12)}" width="384" height="{bas - haut}"/>'
        f'<g class="neon"><circle cx="278" cy="{42 - haut}" r="62" fill="url(#r)"/><ellipse cx="278" cy="{186 - haut}" rx="46" ry="15" fill="url(#r)"/></g>'
        f'<rect class="eteint" x="256" y="0" width="46" height="{78 - haut}" fill="{NOIR}"/>'
        f'<rect width="384" height="{bas - haut}" fill="url(#v)"/>'
        f'<g class="va"><g clip-path="url(#s)" transform="translate(0 {197 - haut - 98})">'
        f'<g class="debout"><image id="i" href="{png(marche)}" width="440" height="100"/></g>'
        '<g class="marche"><g class="pas"><use href="#i" x="-88"/></g></g>'
        '<rect class="braise" x="32" y="20" width="2" height="2" fill="#ff4a52"/></g></g>'
        + tuile(2, 5, 13, 9, 0.22)
        + tuile(1, 7, 9, 17, 0.4)
        + f'<rect class="eclair" width="384" height="{bas - haut}" fill="{PAPIER}"/></g>'
        f'<rect width="1200" height="{h}" fill="url(#b)"/>' + lettres_decoupees("CASE 39", 56, 128, 112),
        "Case 39",
    )


# --- La machine a ecrire ----------------------------------------------------------------------


def machine() -> None:
    corps, pas = 30, 30 * 0.6  # Courier Prime : toutes les lettres ont la meme largeur.
    for langue, phrases in PHRASES.items():
        style = police("CourierPrime-Bold.ttf", "Courier", "".join(phrases)) + "text{font:700 30px Courier,monospace}"
        corps_svg, duree = "", 18
        for i, phrase in enumerate(phrases):
            n, large = len(phrase), len(phrase) * pas
            x = (1200 - large) / 2
            debut = i / 3 * 100
            frappe, fin, efface = debut + n * 0.062 / duree * 100, debut + 29, debut + 31
            # Chaque lettre est un cran de la fenetre qui la montre.
            style += (
                f"@keyframes f{i}{{0%{{width:0}}{debut:.2f}%{{width:0;animation-timing-function:steps({n})}}"
                f"{frappe:.2f}%,{fin:.2f}%{{width:{large:.0f}px;animation-timing-function:steps({n})}}{efface:.2f}%,100%{{width:0}}}}"
                f"#f{i}{{animation:f{i} {duree}s infinite}}"
                f"@keyframes k{i}{{0%,{max(debut - 0.02, 0):.2f}%{{transform:none;opacity:{int(i == 0)}}}{debut:.2f}%{{transform:none;opacity:1;animation-timing-function:steps({n})}}"
                f"{frappe:.2f}%,{fin:.2f}%{{transform:translateX({large:.0f}px);opacity:1;animation-timing-function:steps({n})}}"
                f"{efface:.2f}%,{debut + 33.1:.2f}%{{transform:none;opacity:1}}{debut + 33.2:.2f}%,100%{{transform:none;opacity:0}}}}"
                f"#k{i}{{opacity:0;animation:k{i} {duree}s infinite}}"
            )
            # Sans les mouvements, on lit la premiere phrase.
            corps_svg += (
                f'<clipPath id="c{i}"><rect id="f{i}" x="{x:.0f}" y="0" width="{large if i == 0 else 0:.0f}" height="80"/></clipPath>'
                f'<text x="{x:.0f}" y="49" textLength="{large:.0f}" clip-path="url(#c{i})" fill="{PAPIER}">{phrase}</text>'
                f'<rect id="k{i}" x="{x + 3:.0f}" y="25" width="14" height="30" fill="{NEON}"/>'
            )
        ecrire(f"typed/{langue}", 1200, 80, style, f'<rect width="1200" height="80" fill="{NOIR}"/>{corps_svg}', phrases[0])


# --- Entre deux parties -----------------------------------------------------------------------


def trou(graine: int) -> str:
    """Un impact dans la tole : un trou, un bord retourne, des fentes."""
    r = random.Random(graine)
    n = 11
    bord = [(r.uniform(13, 18), i / n * math.tau) for i in range(n)]
    contour = " ".join(f"{d * math.cos(a):.1f},{d * math.sin(a):.1f}" for d, a in bord)
    fentes = ""
    for i in range(7):
        a = i / 7 * math.tau + r.uniform(-0.3, 0.3)
        x, y, trace = 12 * math.cos(a), 12 * math.sin(a), ""
        for _ in range(r.randint(2, 3)):
            a += r.uniform(-0.45, 0.45)
            x, y = x + r.uniform(7, 13) * math.cos(a), y + r.uniform(7, 13) * math.sin(a)
            trace += f"L{x:.1f} {y:.1f}"
        depart = i / 7 * math.tau
        fentes += f"M{12 * math.cos(depart):.1f} {12 * math.sin(depart):.1f}{trace}"
    return (
        f'<path d="{fentes}" stroke="{CENDRE}" stroke-width="1.6" fill="none"/>'
        f'<polygon points="{contour}" fill="{OS}"/><circle r="11.5" fill="{PIERRE}"/><circle cx="1.5" cy="1.5" r="9.5" fill="#000"/>'
    )


def impacts() -> None:
    style, corps = "", ""
    # Trois coups, plus d'une seconde entre chacun, et un fil rouge qui tremble a chaque fois.
    for i, (x, y, t) in enumerate([(318, 34, 0.9), (642, 58, 2.3), (905, 28, 3.6)]):
        d = t / 14 * 100
        style += (
            f"@keyframes t{i}{{0%,{d:.2f}%{{opacity:0}}{d + 0.1:.2f}%,94%{{opacity:1}}98%,100%{{opacity:0}}}}#t{i}{{animation:t{i} 14s infinite}}"
            f"@keyframes e{i}{{0%,{d:.2f}%{{opacity:0;transform:scale(.3)}}{d + 0.2:.2f}%{{opacity:1;transform:scale(1)}}{d + 1.6:.2f}%,100%{{opacity:0;transform:scale(1.4)}}}}"
            f"#e{i}{{opacity:0;animation:e{i} 14s infinite}}"
        )
        pointes = " ".join(
            f"{(34 if j % 2 == 0 else 13) * math.cos(j / 16 * math.tau):.1f},{(34 if j % 2 == 0 else 13) * math.sin(j / 16 * math.tau):.1f}" for j in range(16)
        )
        corps += (
            f'<g transform="translate({x} {y})"><g id="t{i}">{trou(39 + i)}</g><polygon id="e{i}" points="{pointes}" fill="{PAPIER}"/></g>'
        )
    coups = [t / 14 * 100 for t in (0.9, 2.3, 3.6)]
    cadres = "".join(
        f"{c:.2f}%{{transform:none}}{c + 0.4:.2f}%{{transform:translateY(3px)}}{c + 1:.2f}%{{transform:translateY(-2px)}}{c + 1.8:.2f}%{{transform:none}}" for c in coups
    )
    style += f"@keyframes fil{{0%{{transform:none}}{cadres}}}.fil{{animation:fil 14s infinite}}"
    r = random.Random(3)
    rayures = "".join(f"M{r.randint(0, 1200)} {r.randint(4, 86)}h{r.randint(18, 90)}" for _ in range(46))
    ecrire(
        "impacts",
        1200,
        90,
        style,
        f'<rect width="1200" height="90" fill="{ENCRE}"/><path d="{rayures}" stroke="{ARDOISE}" stroke-width="1.4" opacity=".7"/>'
        f'<path d="M0 1h1200M0 89h1200" stroke="{NOIR}" stroke-width="3"/>'
        f'<path class="fil" d="M-5 52Q600 84 1205 46" stroke="{ROUGE}" stroke-width="3" fill="none"/>{corps}',
        "",
    )


# --- Les pieces a conviction ------------------------------------------------------------------


def pieces() -> None:
    for i, nom in enumerate(PIECES, 1):
        photo = Image.open(SORTIE / f"photos/{nom}.jpg").convert("RGB")
        l, h = 600, 440
        a = [-1.6, 1.3, -0.9, 1.7, -1.3, 1.0][i - 1]
        style = (
            police("Anton-Regular.ttf", "Anton", "123456")
            # Elle se developpe une fois, comme dans le bac, et elle y reste.
            + f"@keyframes bain{{from{{opacity:1}}}}.bain{{opacity:0;animation:bain 2.6s {0.2 + i * 0.35:.2f}s ease-out both}}"
            + f"@keyframes pend{{from{{transform:rotate(-.5deg)}}to{{transform:rotate(.5deg)}}}}.pend{{transform-origin:300px 0;animation:pend {5 + i * 0.4:.1f}s ease-in-out infinite alternate}}"
        )
        ecrire(
            f"exhibits/{i}",
            l,
            h,
            style,
            f'<g class="pend"><g transform="rotate({a} 300 220)">'
            '<rect x="33" y="39" width="540" height="390" fill="#000" opacity=".35"/>'
            f'<rect x="26" y="30" width="540" height="390" fill="{PAPIER}"/>'
            f'<image href="{jpeg(photo)}" x="44" y="48" width="504" height="{504 * photo.height / photo.width:.0f}"/>'
            f'<rect class="bain" x="44" y="48" width="504" height="{504 * photo.height / photo.width:.0f}" fill="{NOIR}"/>'
            # Le trombone.
            f'<path d="M470 14v54a13 13 0 0 0 26 0v-62a9 9 0 0 0-18 0v52" fill="none" stroke="{CENDRE}" stroke-width="4" stroke-linecap="round"/>'
            # Le chevalet numerote, pose devant, comme par terre sur une scene de crime.
            f'<path d="M58 424L78 344h58l20 80z" fill="{ROUGE}"/><path d="M58 424L78 344h7l-18 80z" fill="{SANG}"/>'
            f'<text x="108" y="408" font-family="Anton" font-size="54" text-anchor="middle" fill="{PAPIER}">{i}</text></g></g>',
            f"Exhibit {i}",
        )


# --- Le vinyle --------------------------------------------------------------------------------


def vinyle() -> None:
    sillons = "".join(f'<circle r="{r}" fill="none" stroke="{ENCRE if r % 2 else ARDOISE}" stroke-width="1"/>' for r in range(46, 128, 5))
    style = (
        police("Anton-Regular.ttf", "Anton", "CASE39")
        + "@keyframes tour{to{transform:rotate(360deg)}}.tour{animation:tour 1.8s linear infinite}"
        "@keyframes bras{from{transform:rotate(0)}to{transform:rotate(5deg)}}.bras{animation:bras 24s linear infinite alternate}"
        "@keyframes son{50%{transform:scaleY(.25)}}.son{transform-box:fill-box;transform-origin:bottom;animation:son .9s ease-in-out infinite}"
    )
    barres = "".join(
        f'<rect class="son" style="animation-duration:{0.7 + (i * 37 % 11) / 12:.2f}s;animation-delay:-{i * 0.23:.2f}s" x="{330 + i * 17}" y="{150 - h}" width="11" height="{h}" fill="{ROUGE if i % 5 == 2 else OS}"/>'
        for i, h in enumerate([22, 40, 58, 34, 72, 90, 64, 48, 80, 100, 70, 44, 62, 86, 54, 36, 50, 28])
    )
    ecrire(
        "vinyl",
        660,
        300,
        style,
        f'<rect width="660" height="300" fill="{NOIR}"/><rect x="14" y="14" width="632" height="272" fill="none" stroke="{ARDOISE}" stroke-width="2"/>'
        f'<g transform="translate(165 150)"><circle r="132" fill="{ENCRE}"/><g class="tour"><circle r="128" fill="#000"/>{sillons}'
        f'<path d="M0 0L-40 -121A128 128 0 0 1 22 -126Z" fill="{PAPIER}" opacity=".13"/><path d="M0 0L40 121A128 128 0 0 1 -22 126Z" fill="{PAPIER}" opacity=".13"/>'
        f'<circle r="42" fill="{ROUGE}"/><circle r="42" fill="none" stroke="{SANG}" stroke-width="3"/>'
        f'<text y="-12" font-family="Anton" font-size="17" text-anchor="middle" fill="{PAPIER}">CASE</text>'
        f'<text y="30" font-family="Anton" font-size="20" text-anchor="middle" fill="{PAPIER}">39</text></g><circle r="4" fill="{OS}"/></g>'
        f'<g class="bras" style="transform-origin:300px 44px"><circle cx="300" cy="44" r="15" fill="{PIERRE}"/><path d="M300 44L286 168L246 214" fill="none" stroke="{OS}" stroke-width="6" stroke-linejoin="round"/>'
        f'<rect x="-9" y="-6" width="20" height="30" transform="translate(246 210) rotate(42)" fill="{CENDRE}"/></g>'
        f'{barres}<path d="M330 158h300" stroke="{PIERRE}" stroke-width="2"/>'
        # Lire, en bas a droite.
        f'<circle cx="352" cy="218" r="24" fill="{ROUGE}"/><path d="M345 206v24l20-12z" fill="{PAPIER}"/>'
        f'<path d="M396 218h230" stroke="{ARDOISE}" stroke-width="5"/><path d="M396 218h74" stroke="{ROUGE}" stroke-width="5"/><circle cx="470" cy="218" r="7" fill="{PAPIER}"/>',
        "Play the music",
    )


# --- Les etiquettes ---------------------------------------------------------------------------


def etiquettes() -> None:
    style = police("CourierPrime-Bold.ttf", "Courier", "".join(OUTILS)) + (
        "text{font:700 20px Courier,monospace}@keyframes b{from{transform:rotate(-3.2deg)}to{transform:rotate(3.2deg)}}.b{animation:b 3s ease-in-out infinite alternate}"
    )
    larges = [len(o) * 12 + 28 for o in OUTILS]
    marge = (1200 - sum(larges)) / (len(OUTILS) + 1)
    corps, x = "", marge
    fil = lambda x: 30 + 34 * (1 - ((x - 600) / 600) ** 2)  # noqa: E731
    for i, (outil, large) in enumerate(zip(OUTILS, larges)):
        cx, bas = x + large / 2, 26 + (i % 3) * 14
        y = fil(cx)
        corps += (
            f'<g class="b" style="transform-origin:{cx:.0f}px {y:.0f}px;animation-duration:{2.6 + (i * 5 % 7) / 5:.1f}s;animation-delay:-{i * 0.7:.1f}s">'
            f'<path d="M{cx:.0f} {y:.0f}v{bas}" stroke="{CENDRE}" stroke-width="2"/>'
            f'<path d="M{cx - large / 2:.0f} {y + bas + 14:.0f}l12 -14h{large - 24:.0f}l12 14v32h-{large:.0f}z" fill="{OS}"/>'
            f'<circle cx="{cx:.0f}" cy="{y + bas + 7:.0f}" r="4" fill="{NOIR}"/>'
            f'<text x="{cx:.0f}" y="{y + bas + 36:.0f}" text-anchor="middle" fill="{NOIR}">{outil}</text></g>'
        )
        x += large + marge
    ecrire(
        "tools",
        1200,
        190,
        style,
        f'<rect width="1200" height="190" fill="{NOIR}"/><path d="M0 30Q600 98 1200 30" stroke="{ROUGE}" stroke-width="3" fill="none"/>{corps}',
        ", ".join(OUTILS),
    )


# --- La derniere rue --------------------------------------------------------------------------


def derniere_rue() -> None:
    k, haut, bas = 1200 / 384, 66, 200
    rue = Image.open(IMG / "lieu-cabinet.webp").convert("RGB")
    devant = Image.open(IMG / "lieu-cabinet-devant.webp").convert("RGBA")
    rue.paste(devant, (0, 0), devant)
    rue = rue.crop((0, haut, 384, bas))
    dos = Image.open(IMG / "inspecteur.png").convert("RGBA").crop((0, 100, 88, 200))
    h = round((bas - haut) * k)
    style = """
image{image-rendering:pixelated}
@keyframes souffle{0%{opacity:1}62%{opacity:0}}.s1{animation:souffle 3.6s step-end infinite}
@keyframes descend{0%,8%{transform:translateY(-74px)}46%,62%{transform:none}64%{transform:translateY(-5px)}66%{transform:none}96%,100%{transform:translateY(-74px)}}
.araignee{animation:descend 16s ease-in-out infinite}
@keyframes lampe{0%,71%,74%,100%{opacity:.16}72%,73%{opacity:.42}}.lampe{opacity:.16;animation:lampe 11s infinite}
"""
    pattes = "".join(
        f"M0 {y}l{s * 3} {-2 if y < 1 else -1}l{s * 2} {4}" for y in (-1, 0, 1, 2) for s in (-1, 1)
    )
    ecrire(
        "office",
        1200,
        h,
        style,
        '<defs><linearGradient id="b" x2="0" y2="1"><stop stop-color="#000" stop-opacity=".85"/><stop offset=".3" stop-color="#000" stop-opacity="0"/>'
        '<stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></linearGradient>'
        '<clipPath id="s"><rect width="44" height="100"/></clipPath></defs>'
        f'<g transform="scale({k})"><image href="{png(rue, 14)}" width="384" height="{bas - haut}"/>'
        f'<rect class="lampe" width="384" height="{bas - haut}" fill="#000"/>'
        # Il regarde son tableau, de dos. Il respire.
        f'<g transform="translate(132 {196 - haut - 98})"><g clip-path="url(#s)"><image id="d" href="{png(dos)}" x="-44" width="88" height="100"/>'
        f'<g class="s1"><rect width="44" height="100" fill="none"/><use href="#d"/></g></g></g>'
        # Au-dessus du bureau, quelqu'un descend voir.
        f'<g transform="translate(318 46)"><g class="araignee"><path d="M0 -130V-2" stroke="{CENDRE}" stroke-width=".5"/>'
        f'<path d="{pattes}" stroke="#000" stroke-width="1" fill="none"/><ellipse cy="2.4" rx="2.8" ry="3.4" fill="#000"/><circle cy="-1.6" r="1.9" fill="#000"/>'
        f'<path d="M-1 1.4h2l-2 2.6h2z" fill="{ROUGE}"/></g></g></g>'
        f'<rect width="1200" height="{h}" fill="url(#b)"/>',
        "The office, late",
    )


def main() -> None:
    enseigne()
    machine()
    impacts()
    vinyle()
    etiquettes()
    derniere_rue()
    if (SORTIE / "photos").exists():
        pieces()


if __name__ == "__main__":
    main()
