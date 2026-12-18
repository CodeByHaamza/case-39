"""Les lieux, les indices, le plan du club et la photo de presse, en SVG."""
from math import cos, pi, sin

from langues import mots as ailleurs
from visages import visage

N, B, R, G = "#0c0b0a", "#ffffff", "#b3121d", "#8c8880"


def _trait(d, w=2.0, c=N, fill="none"):
    return f'<path d="{d}" fill="{fill}" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'


def _svg(corps, l, h, classe, fond=N):
    return (f'<svg class="{classe}" viewBox="0 0 {l} {h}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">'
            f'<rect width="{l}" height="{h}" fill="{fond}"/>{corps}</svg>')


# ------------------------------------------------------- les lieux
def salle():
    plis = "".join(_trait(f"M{x} 22Q{x + 3} 60 {x - 1} 112", 1.5, B) for x in range(66, 240, 9))
    touches = "".join(f'<rect x="{30 + i * 4.6}" y="108" width="3.8" height="8" fill="{B}"/>' for i in range(11))
    tables = "".join(
        f'<path d="M{x - 3} {y - 10}L{x - r * 1.4} {y + 3}H{x + r * 1.4}L{x + 3} {y - 10}Z" fill="{B}"/><ellipse cx="{x}" cy="{y + 5}" rx="{r * 1.5}" ry="{r * .4}" fill="{B}"/>'
        f'<path d="M{x - 3.5} {y - 15}H{x + 3.5}L{x + 6} {y - 9}H{x - 6}Z" fill="{c}" stroke="{N}" stroke-width="1"/><path d="M{x} {y + 6}V{y + r + 14}" stroke="{B}" stroke-width="1.6"/>'
        for x, y, r, c in ((52, 160, 17, B), (128, 168, 20, R), (206, 162, 18, B), (270, 172, 21, B)))
    return _svg(
        f'<path d="M150 -6L102 112H198Z" fill="{B}" opacity=".16"/>{plis}<ellipse cx="150" cy="92" rx="40" ry="24" fill="{B}"/>'
        + "".join(_trait(f"M{x} 70Q{x + 2} 92 {x - 1} 114", 1.4) for x in range(116, 190, 9))
        + _trait("M60 22H240M60 114H240", 2.4, B)
        + f'<path d="M133 6H167L160 20H140Z" fill="{N}" stroke="{B}" stroke-width="2"/><circle cx="150" cy="13" r="4.5" fill="{B}"/>'
        + f'<path d="M18 82H86V104H18Z" fill="{N}" stroke="{B}" stroke-width="1.8"/>{touches}<path d="M24 118V140M80 118V140M20 118H86" stroke="{B}" stroke-width="2"/>' + tables,
        300, 200, "decor")


def loge():
    ampoules = "".join(f'<circle cx="{x}" cy="{y}" r="5" fill="{B}"/>' for x, y in
                       [(92, y) for y in range(34, 130, 18)] + [(208, y) for y in range(34, 130, 18)] + [(x, 20) for x in range(110, 200, 20)])
    return _svg(
        f'<rect x="100" y="28" width="100" height="98" fill="{B}"/><rect x="106" y="34" width="88" height="92" fill="{N}"/><path d="M106 34H140L118 126H106Z" fill="{B}"/><path d="M150 34H158L136 126H128Z" fill="{B}"/>{ampoules}'
        f'<path d="M58 132H242V142H58Z" fill="{B}"/><path d="M70 142V200M230 142V200" stroke="{B}" stroke-width="4"/>'
        f'<path d="M82 132V116H92V132ZM98 132V122H110V132ZM204 132V110H211V132ZM216 132V120H226V132Z" fill="{B}" stroke="{N}" stroke-width="1"/>'
        f'<path d="M124 200V120Q150 106 176 120V200" fill="{N}" stroke="{B}" stroke-width="3"/><path d="M124 158H176" stroke="{B}" stroke-width="3"/>'
        f'<path d="M134 112C146 106 158 107 168 113L173 152C170 168 176 176 172 190L161 188C164 174 158 164 160 150L157 124C150 121 144 121 138 124Z" fill="{R}" stroke="{N}" stroke-width="1.2"/>',
        300, 200, "decor")


def ruelle():
    pluie = "".join(f'<path d="M{(i * 53) % 320} {(i * 37) % 190}l-5 17" stroke="{B}" stroke-width="{.7 + i % 3 * .3}"/>' for i in range(70))
    def briques(x0, x1, sens):
        s = ""
        for r in range(9):
            y = 12 + r * 18
            for k in range(4):
                a = x0 + (x1 - x0) * ((k + (r % 2) * .5) / 4)
                s += f'<path d="M{a:.0f} {y + abs(a - x0) * sens * .12:.0f}h{(x1 - x0) / 5.2:.0f}" stroke="{B}" stroke-width="1.3"/>'
        return s
    return _svg(
        briques(0, 96, 1) + briques(300, 214, 1)
        + f'<path d="M104 200L128 60H182L206 200Z" fill="{B}" opacity=".13"/><path d="M150 46L88 200H212Z" fill="{B}" opacity=".9"/>'
        f'<path d="M147 40H153V200H147Z" fill="{N}"/><path d="M136 40L141 22H159L164 40Z" fill="{N}" stroke="{B}" stroke-width="2"/><path d="M142 38L145 26H155L158 38Z" fill="{B}"/>'
        f'<path d="M226 78H274V184H226Z" fill="{N}" stroke="{B}" stroke-width="2.6"/><path d="M232 84H268V178H232ZM232 131H268" fill="none" stroke="{B}" stroke-width="1.2"/><circle cx="263" cy="136" r="2.6" fill="{B}"/>'
        f'<path d="M243 66H257V74H243Z" fill="{R}" stroke="{B}" stroke-width="1.2"/>'
        f'<path d="M26 200V150H62V200M22 150H66M34 150V142H54V150" fill="{N}" stroke="{B}" stroke-width="2"/>'
        f'<ellipse cx="150" cy="186" rx="44" ry="7" fill="{N}"/><path d="M122 186H178M134 190H168" stroke="{B}" stroke-width="1.4"/>' + pluie,
        300, 200, "decor")


def bureau():
    stores = "".join(f'<path d="M188 {y}L286 {y - 8}V{y - 2}L188 {y + 6}Z" fill="{B}"/>' for y in range(24, 112, 12))
    return _svg(
        stores + "".join(f'<path d="M0 {y}L130 {y - 12}V{y - 8}L0 {y + 4}Z" fill="{B}" opacity=".35"/>' for y in range(34, 120, 14))
        + f'<path d="M96 60L56 136H156L116 60Z" fill="{B}" opacity=".92"/><path d="M92 46H120L128 62H84Z" fill="{N}" stroke="{B}" stroke-width="2"/><path d="M106 62V128" stroke="{N}" stroke-width="3"/>'
        f'<path d="M10 136H290V150H10Z" fill="{B}"/><path d="M24 150V200M276 150V200" stroke="{B}" stroke-width="5"/>'
        f'<path d="M154 136L162 104H226L234 136Z" fill="{N}" stroke="{B}" stroke-width="2"/><path d="M168 104V82H220V104" fill="{B}" stroke="{N}" stroke-width="1"/><path d="M175 90H212M175 96H204" stroke="{N}" stroke-width="1.4"/>'
        + "".join(f'<circle cx="{170 + i * 9 + (r % 2) * 4}" cy="{114 + r * 7}" r="2.5" fill="{B}"/>' for r in range(3) for i in range(6))
        + f'<rect x="188" y="100" width="12" height="3.4" fill="{R}"/>'
        f'<path d="M34 136Q34 124 52 124Q70 124 70 136Z" fill="{N}"/><path d="M50 126L76 116L78 120L54 130Z" fill="{N}"/><path d="M76 116C82 102 72 96 80 84C88 72 78 64 84 52" stroke="{N}" stroke-width="2" fill="none"/>'
        f'<path d="M250 136V96H286V136" fill="{N}" stroke="{B}" stroke-width="2"/><circle cx="268" cy="116" r="8" fill="none" stroke="{B}" stroke-width="2"/><path d="M268 108V124M260 116H276" stroke="{B}" stroke-width="1.6"/>',
        300, 200, "decor")


def regie():
    return _svg(
        "".join(_trait(f"M{x} 0V200", 1, G) for x in range(12, 300, 24))
        + f'<path d="M150 18L52 200H248Z" fill="{B}" opacity=".16"/><path d="M98 26H202V200H98Z" fill="{B}"/><path d="M106 34H194V200H106Z" fill="{N}"/>'
        f'<path d="M116 46H184V104H116ZM116 118H184V186H116Z" fill="none" stroke="{B}" stroke-width="1.8"/>'
        f'<circle cx="182" cy="112" r="5" fill="{B}"/><path d="M178 120H186V132H178Z" fill="{B}"/><path d="M182 122.5a1.9 1.9 0 0 1 1 3.4l.7 3.6h-3.4l.7-3.6a1.9 1.9 0 0 1 1-3.4Z" fill="{N}"/>'
        f'<circle cx="150" cy="13" r="7" fill="{R}" stroke="{B}" stroke-width="2"/><path d="M0 176H98M202 176H300" stroke="{B}" stroke-width="2"/>'
        f'<path d="M0 20C40 24 60 60 98 62" fill="none" stroke="{B}" stroke-width="2.6"/><text x="150" y="80" text-anchor="middle" font-family="Limelight" font-size="15" fill="{B}">BOOTH</text>',
        300, 200, "decor")


LIEUX = {"salle": salle, "loge": loge, "ruelle": ruelle, "bureau": bureau, "regie": regie}


# ------------------------------------------------------ les indices
def _i(corps):
    return _svg(corps, 200, 120, "dessin")


def _manteau(x, mouille):
    s = (f'<path d="M{x} 18V26M{x - 5} 18H{x + 5}" stroke="{B}" stroke-width="2.4"/>'
         f'<path d="M{x - 9} 26H{x + 9}L{x + 21} 36L{x + 18} 98H{x - 18}L{x - 21} 36Z" fill="{N}" stroke="{B}" stroke-width="2"/><path d="M{x - 9} 26L{x} 48L{x + 9} 26M{x} 48V98M{x - 13} 72H{x - 5}M{x + 5} 72H{x + 13}" stroke="{B}" stroke-width="1.4" fill="none"/>')
    if mouille:
        s += f'<path d="M{x - 18} 86Q{x - 9} 80 {x} 87Q{x + 9} 92 {x + 18} 84V98H{x - 18}Z" fill="{B}"/>' + "".join(
            f'<path d="M{x + d} {y}q-3 5 0 6q3 -1 0 -6Z" fill="{B}"/>' for d, y in ((-14, 101), (-4, 104), (7, 100), (15, 106), (2, 112), (-10, 112)))
    return s


# Ce qui est ecrit sur les objets. Sur la machine, le « e » saute au-dessus de la ligne. Les autres langues sont dans langues/.
_MOTS = {
    "en": {"frappe": "letter", "disque": "The L. N.",
           "programme": ("The Black Velvet", "9:30 · First set", "10:30 · Intermission", "10:55", "The Last Note", "curtain down")},
    "fr": {"frappe": "lettre", "disque": "La D. N.",
           "programme": ("Le Velours Noir", "21 h 30 · Premier set", "22 h 30 · Entracte", "22 h 55", "La Dernière Note", "rideau fermé")},
}


def indice(k, langue="en"):
    mots = _MOTS.get(langue) or ailleurs(langue)["objets"]
    if k == "I1":
        return _i(f'<path d="M10 16H190" stroke="{B}" stroke-width="3"/>' + _manteau(46, True) + _manteau(100, False) + _manteau(154, False))
    if k == "I2":
        return _i(f'<path d="M66 20H134L120 70H80Z" fill="{N}" stroke="{B}" stroke-width="2.4"/><circle cx="100" cy="44" r="17" fill="{B}"/><circle cx="100" cy="44" r="7" fill="{N}"/>'
                  + "".join(_trait(f"M{100 - 34 - d} {24 - d * .3}Q{100 - 44 - d} 44 {100 - 34 - d} {64 + d * .3}M{134 + d} {24 - d * .3}Q{144 + d} 44 {134 + d} {64 + d * .3}", 1.8, B) for d in (0, 12, 24))
                  + f'<path d="M100 70C100 96 120 92 140 92S168 96 176 88V30H200" fill="none" stroke="{B}" stroke-width="3"/><path d="M168 0V120" stroke="{B}" stroke-width="1.2" stroke-dasharray="6 5"/>')
    if k == "I3":
        return _i(f'<path d="M28 30H172V102H28Z" fill="{N}" stroke="{B}" stroke-width="2.4"/><path d="M28 30L44 12H188L172 30" fill="{N}" stroke="{B}" stroke-width="2"/>'
                  + "".join(f'<circle cx="{x}" cy="66" r="18" fill="none" stroke="{B}" stroke-width="{w}"/><circle cx="{x}" cy="66" r="13" fill="none" stroke="{B}" stroke-width="1.2"/><path d="M{x + 12} 79l7 9" stroke="{B}" stroke-width="2"/>' for x, w in ((58, 2.2), (100, 2.2)))
                  + f'<circle cx="142" cy="66" r="18" fill="none" stroke="{R}" stroke-width="2" stroke-dasharray="4 4"/>')
    if k == "I4":
        return _i(f'<path d="M14 60C14 34 40 28 70 34L168 46C190 50 192 88 168 92L60 98C30 100 14 86 14 60Z" fill="{N}" stroke="{B}" stroke-width="2.6"/>'
                  f'<path d="M34 62C34 46 56 44 62 58C64 66 60 70 66 70L166 56V66L70 84C40 90 34 78 34 62Z" fill="{B}"/><path d="M166 56L178 62L166 66Z" fill="{B}"/>'
                  + "".join(f'<circle cx="{82 + i * 15}" cy="{74 - i * 2.2}" r="3.6" fill="{N}"/>' for i in range(5)) + f'<path d="M150 90h14v8h-14zM88 94h14v8H88z" fill="{B}"/>')
    if k == "I5":
        return _i(f'<path d="M0 92L200 78V120H0Z" fill="{B}"/><path d="M0 0H200V22H0Z" fill="{B}"/><path d="M150 22V82M30 22V90" stroke="{B}" stroke-width="5"/>'
                  f'<ellipse cx="104" cy="96" rx="22" ry="4.4" fill="{N}"/><circle cx="100" cy="80" r="15" fill="{R}"/><circle cx="94.6" cy="74.5" r="4" fill="{B}"/><path d="M106 66Q112 56 120 58Q126 61 121 66" fill="none" stroke="{B}" stroke-width="2.4"/>')
    if k == "I6":
        return _i(f'<path d="M62 8H138V82H62Z" fill="{B}"/><path d="M68 14H132V82H68Z" fill="{N}"/><path d="M68 14H96L78 82H68Z" fill="{B}"/><path d="M104 14H111L93 82H86Z" fill="{B}"/>'
                  f'<path d="M30 86H170V93H30Z" fill="{B}"/><path d="M40 86V72H50V86ZM148 86V66H155V86ZM160 86V75H167V86Z" fill="{B}" stroke="{N}"/><path d="M84 120V66Q100 58 116 66V120M84 96H116" fill="{N}" stroke="{B}" stroke-width="2.6"/>')
    if k == "I7":
        return _i(f'<path d="M62 8H138V112H62Z" fill="{N}" stroke="{B}" stroke-width="3"/>' + "".join(f'<circle cx="{x}" cy="{y}" r="2" fill="{B}"/>' for x in (70, 100, 130) for y in (16, 38, 60, 82, 104))
                  + f'<path d="M124 56H132V74H124Z" fill="{B}"/>' + "".join(f'<path d="M{(i * 41) % 200} {(i * 29) % 110}l-4 13" stroke="{B}" stroke-width="1.1"/>' for i in range(34) if not 58 < (i * 41) % 200 < 144) + f'<path d="M0 112H200" stroke="{B}" stroke-width="3"/>')
    if k == "I8":
        def pas(x, y, a, c):
            return f'<g transform="translate({x} {y}) rotate({a})"><path d="M-7 -20C-9 -30 9 -30 8 -18C8 -10 6 -6 5 0H-5C-5 -8 -7 -12 -7 -20Z" fill="{c}"/><path d="M-5 5H5V13Q0 18 -5 13Z" fill="{c}"/></g>'
        return _i(f'<ellipse cx="100" cy="62" rx="92" ry="52" fill="{B}"/>' + pas(64, 50, 80, N) + pas(66, 80, 98, N) + pas(138, 46, -82, N) + pas(136, 78, -100, N)
                  + f'<path d="M100 18V108" stroke="{N}" stroke-width="1.2" stroke-dasharray="4 5"/>')
    if k == "I9":
        return _i(f'<path d="M30 106L42 62H158L170 106Z" fill="{N}" stroke="{B}" stroke-width="2.4"/><path d="M36 50H164V62H36Z" fill="{B}"/><path d="M54 50V8H146V50" fill="{B}"/>'
                  f'<g font-family="Special Elite" font-size="17" fill="{N}">{"".join(f'<text x="{x}" y="{32 if m == "e" else 37}" fill="{R if m == "e" else N}">{m}</text>' for x, m in ((round(97.2 + (i - len(mots["frappe"]) / 2) * 10.4, 1), m) for i, m in enumerate(mots["frappe"])))}</g><path d="M62 39H138" stroke="{G}" stroke-width=".8"/>'
                  + "".join(f'<circle cx="{54 + i * 13 + (r % 2) * 6}" cy="{72 + r * 11}" r="4" fill="{B}"/>' for r in range(3) for i in range(7)))
    if k == "I10":
        return _i(f'<path d="M16 46H184V104H16Z" fill="{N}" stroke="{B}" stroke-width="2.6"/><ellipse cx="84" cy="62" rx="58" ry="24" fill="{B}"/><ellipse cx="84" cy="60" rx="54" ry="21" fill="{N}"/>'
                  + "".join(f'<ellipse cx="84" cy="60" rx="{r}" ry="{r * .39:.1f}" fill="none" stroke="{B}" stroke-width=".8"/>' for r in (48, 42, 36, 30)) + f'<ellipse cx="84" cy="60" rx="16" ry="6.4" fill="{B}"/><circle cx="84" cy="60" r="1.6" fill="{N}"/>'
                  f'<path d="M166 52C168 34 140 26 122 50L112 58" fill="none" stroke="{B}" stroke-width="3.4"/><path d="M106 55L116 52L118 62L108 64Z" fill="{B}"/><circle cx="166" cy="56" r="7" fill="{B}"/><circle cx="150" cy="92" r="4" fill="{R}"/><path d="M184 92H200" stroke="{B}" stroke-width="3"/>')
    if k == "I11":
        def disque(x, y, t, r=37):
            return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="{N}" stroke="{B}" stroke-width="2"/>' + "".join(f'<circle cx="{x}" cy="{y}" r="{q}" fill="none" stroke="{B}" stroke-width=".7"/>' for q in (33, 29, 25, 21))
                    + f'<circle cx="{x}" cy="{y}" r="16" fill="{B}"/><circle cx="{x}" cy="{y}" r="1.6" fill="{N}"/><text x="{x}" y="{y - 4}" text-anchor="middle" font-family="La Belle Aurore" font-size="7.2" fill="{N}">{mots["disque"]}</text><text x="{x}" y="{y + 12}" text-anchor="middle" font-family="La Belle Aurore" font-size="10" fill="{R}">{t}</text>')
        return _i(disque(44, 66, "1 · 2") + disque(100, 54, "3 · 4") + disque(156, 66, "5 · 6"))
    if k == "I12":
        titre, un, deux, heure, morceau, rideau = mots["programme"]
        return _i(f'<path d="M58 4L142 10L136 118L52 112Z" fill="{B}"/><g transform="rotate(4 98 60)" text-anchor="middle" fill="{N}"><text x="98" y="27" font-family="Limelight" font-size="{min(8, 128 / len(titre)):.3g}">{titre}</text><path d="M66 33H130" stroke="{N}" stroke-width="1"/>'
                  f'<g font-family="Courier Prime" font-size="{min(5.7, 114 / max(len(un), len(deux))):.3g}"><text x="98" y="46">{un}</text><text x="98" y="59">{deux}</text></g><text x="98" y="75" font-family="Courier Prime" font-weight="700" font-size="7.4">{heure}</text><text x="98" y="88" font-family="Limelight" font-size="8.4">{morceau}</text><path d="M72 95H124" stroke="{R}" stroke-width="1.6"/><text x="98" y="105" font-family="Courier Prime" font-size="6">{rideau}</text></g>')
    raise KeyError(k)


# ---------------------------------------------------------- le plan
# Les mots du plan. Les noms propres ne changent pas. Les autres langues sont dans langues/.
_PLAN = {
    "en": {"ALLEY": "ALLEY", "DRESSING": "DRESSING", "ROOM": "ROOM", "CONTROL": "CONTROL", "BOOTH": "BOOTH", "Storage": "Storage", "OFFICE": "OFFICE", "W.C.": "W.C.", "hallway": "hallway", "mirror": "mirror", "STAGE": "STAGE", "curtain": "curtain", "speaker": "speaker", "clock": "clock", "MAIN ROOM": "MAIN ROOM", "coat check": "coat check", "ENTRANCE": "ENTRANCE", "15 feet": "15 feet"},
    "fr": {"ALLEY": "RUELLE", "DRESSING": "", "ROOM": "LOGE", "CONTROL": "RÉGIE", "BOOTH": "", "Storage": "Réserve", "OFFICE": "BUREAU", "W.C.": "W.-C.", "hallway": "couloir", "mirror": "miroir", "STAGE": "SCÈNE", "curtain": "rideau", "speaker": "haut-parleur", "clock": "horloge", "MAIN ROOM": "SALLE", "coat check": "vestiaire", "ENTRANCE": "ENTRÉE", "15 feet": "4,5 mètres"},
}


def plan(langue="en"):
    e = (_PLAN.get(langue) or ailleurs(langue)["plan"]).__getitem__
    m = lambda d, w=1.9: f'<path d="{d}" fill="none" stroke="{N}" stroke-width="{w}" stroke-linecap="square"/>'
    t = lambda x, y, s, c=4.4, a=0: f'<text x="{x}" y="{y}" text-anchor="middle" font-family="Courier Prime" font-size="{c}" fill="{N}"{f" transform=\'rotate({a} {x} {y})\'" if a else ""}>{s}</text>'
    porte = lambda x, y, dx, dy, r: (f'<path d="M{x} {y}L{x + dx} {y + dy}" stroke="{B}" stroke-width="2.6"/><path d="M{x} {y}{r}" fill="none" stroke="{N}" stroke-width=".7"/>')
    tables = "".join(f'<circle cx="{x}" cy="{y}" r="4.4" fill="none" stroke="{N}" stroke-width=".7"/>' for y in (138, 154, 170, 186) for x in range(58 + (y // 16 % 2) * 7, 164, 15))
    hach = "".join(f'<path d="M{x} 4L{x - 12} 20" stroke="{N}" stroke-width=".35"/>' for x in range(16, 186, 4))
    return f'''<svg class="plan" viewBox="0 0 180 226" xmlns="http://www.w3.org/2000/svg">
<clipPath id="ru"><rect x="10" y="4" width="160" height="16"/></clipPath><g clip-path="url(#ru)">{hach}</g>
<rect x="64" y="7.5" width="40" height="9" fill="{B}"/>{t(84, 13.6, e("ALLEY"), 5)}
<circle cx="112" cy="12" r="1.8" fill="{B}" stroke="{N}" stroke-width=".9"/><path d="M112 5.6v2.6M112 15.8v2.6M105.6 12h2.6M115.8 12h2.6" stroke="{N}" stroke-width=".7"/>
{m("M10 20H170V216H10Z", 2.6)}
{m("M10 64H56M66 64H88M96 64H128")}{m("M128 20V64")}{m("M142 20V34M142 44V78")}{m("M72 20V64M104 20V64", 1.5)}{m("M10 78H18M28 78H170", 1.9)}
{m("M142 64H170", 1.2)}
{porte(56, 64, 10, 0, "v-10a10 10 0 0 1 10 10")}{porte(88, 64, 8, 0, "v-8a8 8 0 0 1 8 8")}{porte(142, 34, 0, 10, "h10a10 10 0 0 1 -10 10")}
<path d="M130 20H140" stroke="{N}" stroke-width="4.4"/><path d="M130 20H140" stroke="{B}" stroke-width="1"/>
{t(40, 29.4, e("DRESSING"), 5.4)}{t(40, 35.4, e("ROOM"), 5.4)}{t(40, 41.4, "Arthur Vance", 3.8)}{t(88, 39, e("CONTROL"), 4.6)}{t(88, 45, e("BOOTH"), 4.6)}{t(116, 42, e("Storage"), 4)}{t(156, 53, e("OFFICE"), min(4.8, 43 / len(e("OFFICE"))))}{t(156, 59, "V. Moretti", 3.6)}{t(156, 72.6, e("W.C."), 3.6)}
{t(74, 72.6, e("hallway"), 4)}{t(137, 56, e("hallway"), 4, -90)}
<path d="M20 60.5H34V56H20ZM24 56V53H30V56" fill="none" stroke="{N}" stroke-width=".7"/><circle cx="27" cy="49.6" r="2" fill="none" stroke="{N}" stroke-width=".7"/><path d="M11.6 44V56" stroke="{N}" stroke-width="1.2"/>{t(15.4, 51, e("mirror"), 2.9, -90)}
{porte(18, 78, 10, 0, "v-10a10 10 0 0 1 10 10")}
<path d="M62 78V100H152V78" fill="none" stroke="{N}" stroke-width="1.2"/><path d="M62 100H152" stroke="{N}" stroke-width="1.6" stroke-dasharray="3 1.6"/>{t(107, 91, e("STAGE"), 6)}{t(128, 98, e("curtain"), 3.4)}
<path d="M100 103.4H114L111 108.4H103Z" fill="{N}"/>{t(107, 113, e("speaker"), 3.4)}
<path d="M40 100H56V108C56 114 40 114 40 108Z" fill="none" stroke="{N}" stroke-width="1"/><path d="M40 103H56" stroke="{N}" stroke-width=".6"/>{t(48, 119, "piano", 3.8)}
<path d="M14 126H26V192H14" fill="none" stroke="{N}" stroke-width="1.3"/>{t(21.4, 159, "BAR", 5.6, -90)}{"".join(f'<circle cx="31" cy="{y}" r="1.9" fill="none" stroke="{N}" stroke-width=".7"/>' for y in range(130, 192, 8))}
<circle cx="12.8" cy="112" r="2.6" fill="{B}" stroke="{N}" stroke-width=".8"/><path d="M12.8 110.4V112L14 112.6" stroke="{N}" stroke-width=".6" fill="none"/>{t({"en": 21.6, "fr": 23}.get(langue, 16.6 + .96 * len(e("clock"))), 113.2, e("clock"), 3.2)}
{tables}{t(107, 127, e("MAIN ROOM"), 7)}
{m("M10 200H48V206", 1.3)}{t(28, 209.6, e("coat check"), 4)}
<path d="M80 216H100" stroke="{B}" stroke-width="3.4"/><path d="M80 216v-10a10 10 0 0 1 10 10a10 10 0 0 1 10 -10v10" fill="none" stroke="{N}" stroke-width=".7"/>{t(90, 223, e("ENTRANCE"), 4.6)}
<path d="M140 222.5H162.9M140 221V224M162.9 221V224" stroke="{N}" stroke-width=".7"/>{t(151.4, 220.4, e("15 feet"), 3.2)}
</svg>'''


# --------------------------------------------------------- la photo
def photo():
    """Le bar pendant le solo, a 23 h 10. Une photo de 1934 : pas de rouge."""
    def perso(k, x, y, e, humeur="a"):
        corps = visage(k, humeur, fond="", gris=True).replace("<svg ", '<svg width="1000" height="1200" ', 1)
        return f'<g transform="translate({x} {y}) scale({e})">{corps}</g>'
    bouteilles = ""
    for e, y in enumerate((118, 188)):
        for i in range(21):
            x, h, l = 18 + i * 28 + (e * 9), 34 + (i * 7 + e * 5) % 15, 8 + (i * 5) % 5
            t = ("#22201e", "#6f6b64", "#3d3a36", "#a7a298", "#55514b")[(i * 3 + e) % 5]
            bouteilles += f'<path d="M{x} {y}V{y - h * .62:.0f}Q{x} {y - h * .74:.0f} {x + l * .32:.1f} {y - h * .78:.0f}V{y - h}H{x + l * .68:.1f}V{y - h * .78:.0f}Q{x + l} {y - h * .74:.0f} {x + l} {y - h * .62:.0f}V{y}Z" fill="{t}"/><path d="M{x + 1.6} {y - 3}V{y - h * .55:.0f}" stroke="#e9e6df" stroke-width="1"/>'
    a_h, a_m = (23 % 12 + 10 / 60) * 30, 10 * 6
    aig = lambda a, l, w: f'<path d="M472 62L{472 + l * sin(a * pi / 180):.1f} {62 - l * cos(a * pi / 180):.1f}" stroke="{N}" stroke-width="{w}" stroke-linecap="round"/>'
    heures = "".join(f'<text x="{472 + 25 * sin(h * pi / 6):.1f}" y="{62 - 25 * cos(h * pi / 6) + 3:.1f}" text-anchor="middle" font-family="Old Standard TT" font-size="9.5" fill="{N}">{h}</text>' for h in range(1, 13))
    grain = '<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="34"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .55 -.16"/></filter>'
    return f'''<svg class="photo" viewBox="0 0 600 420" xmlns="http://www.w3.org/2000/svg"><defs>{grain}
<radialGradient id="lampe" cx=".46" cy=".3" r=".75"><stop offset="0" stop-color="#f4f1ea"/><stop offset=".42" stop-color="#a8a49b"/><stop offset="1" stop-color="#1a1918"/></radialGradient>
<radialGradient id="bord" cx=".5" cy=".5" r=".72"><stop offset=".55" stop-opacity="0"/><stop offset="1" stop-opacity=".82"/></radialGradient></defs>
<rect width="600" height="420" fill="url(#lampe)"/><path d="M0 118H600V124H0ZM0 188H600V194H0Z" fill="#2b2927"/>{bouteilles}
<path d="M262 0V26" stroke="{N}" stroke-width="3"/><path d="M232 46C234 28 290 28 292 46Z" fill="{N}"/><ellipse cx="262" cy="47" rx="26" ry="5" fill="#fff"/>
<circle cx="472" cy="62" r="38" fill="#f6f4ee" stroke="{N}" stroke-width="6"/>{heures}{aig(a_h, 15, 4.2)}{aig(a_m, 26, 2.6)}<circle cx="472" cy="62" r="3" fill="{N}"/>
{perso("sam", 54, 58, .27)}
<path d="M0 316H600V336H0Z" fill="#e4e0d6"/><path d="M0 336H600V420H0Z" fill="#23211f"/><path d="M0 344H600" stroke="#8a867d" stroke-width="2"/>{"".join(f'<path d="M{x} 350V420" stroke="#4a4642" stroke-width="2"/>' for x in range(30, 600, 48))}
<path d="M196 316V296H212V316ZM201 296V286H207V296Z" fill="#fff" stroke="{N}" stroke-width="1.4"/>
{perso("clara", 290, 62, .3)}
<path d="M322 318L328 290H350L356 318Z" fill="#fff" opacity=".9" stroke="{N}" stroke-width="1.4"/><path d="M326 300H353" stroke="{N}" stroke-width="1.2"/><path d="M335 290L344 276" stroke="{N}" stroke-width="1.6"/>
<rect width="600" height="420" fill="url(#bord)"/><rect width="600" height="420" filter="url(#grain)" opacity=".5"/></svg>'''


def dos():
    """Le dos des cartes : le meme a l'endroit et a l'envers, peu d'encre."""
    def moitie():
        rayons = "".join(f'<path d="M35 49L{35 + 60 * sin(a * pi / 180):.2f} {49 - 60 * cos(a * pi / 180):.2f}" stroke="{N}" stroke-width=".32"/>' for a in range(-84, 91, 7))
        return (f'<g clip-path="url(#dc)">{rayons}</g>'
                f'<circle cx="35" cy="49" r="17.5" fill="{B}"/>'
                f'<text x="35" y="21" text-anchor="middle" font-family="Limelight" font-size="5.6" fill="{N}" stroke="{B}" stroke-width="2.4" paint-order="stroke">CASE</text>')
    return f'''<svg class="dos" viewBox="0 0 70 98" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="dc"><rect x="7" y="7" width="56" height="42"/></clipPath></defs>
<rect width="70" height="98" fill="{B}"/>{moitie()}<g transform="rotate(180 35 49)">{moitie()}</g>
<circle cx="35" cy="49" r="16" fill="none" stroke="{N}" stroke-width=".5"/><circle cx="35" cy="49" r="14.4" fill="none" stroke="{N}" stroke-width=".9"/>
<text x="35" y="47.4" text-anchor="middle" font-family="Limelight" font-size="11" fill="{N}">39</text><g transform="rotate(180 35 49)"><text x="35" y="47.4" text-anchor="middle" font-family="Limelight" font-size="11" fill="{N}">39</text></g>
<path d="M22 49H48" stroke="{R}" stroke-width=".9"/><rect x="5" y="5" width="60" height="88" fill="none" stroke="{N}" stroke-width=".9"/><rect x="7" y="7" width="56" height="84" fill="none" stroke="{N}" stroke-width=".35"/></svg>'''


if __name__ == "__main__":
    from pathlib import Path
    import sys
    h = "".join(f'<div style="width:300px;height:200px">{f()}</div>' for f in LIEUX.values())
    h += "".join(f'<div style="width:300px;height:180px">{indice(f"I{i}")}</div>' for i in range(1, 13))
    h += f'<div style="grid-column:span 2;background:#fff">{plan()}</div><div style="grid-column:span 2">{photo()}</div><div>{dos()}</div>'
    Path(sys.argv[1]).write_text(f'<body style="margin:8px;background:#bbb;display:grid;grid-template-columns:repeat(5,300px);gap:8px;align-items:start"><style>svg{{width:100%;display:block}}</style>{h}', encoding="utf-8")
