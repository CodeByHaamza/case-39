"""Les documents et les indices de l'affaire 2, dans les six langues. Les mots sont dans langues/deux.py.

Meme papier et memes polices que la premiere affaire (style.css). Une page par document, une petite gravure par indice.
documents_jeu.py en fait des images, avec les empreintes de empreintes.py.
"""
import base64
import io
from math import cos, pi, sin

from decors import B, G, N, R, _svg, _trait
from documents import page
from empreintes import encre
from langues.deux import dire

OMBRE = "#4a4642"


def _flocons(n, l, h, c=B, graine=7):
    return "".join(f'<circle cx="{(i * 137 + graine * 31) % l}" cy="{(i * 89 + (i * i) % 53) % h}" r="{1 + i % 3 * .8:.1f}" fill="{c}"/>' for i in range(n))


def _taxi(x, y, e=1.0, numero="", corps=B, sombre=N, rouge=False):
    """Un taxi de profil, le nez a gauche. 200 de long, les roues posees sur y."""
    damier = "".join(f'<path d="M{46 + i * 10} {-50 + (i % 2) * 5}h10v5h-10Z" fill="{sombre}"/>' for i in range(11))
    return (f'<g transform="translate({x} {y}) scale({e})"><path d="M4 -18C4 -44 14 -50 44 -54L62 -84C66 -92 74 -94 84 -94H142C154 -94 160 -90 166 -80L178 -54C192 -52 198 -46 198 -18Z" fill="{corps}" stroke="{sombre}" stroke-width="3"/>'
            f'<path d="M66 -58L78 -84H106V-58ZM114 -58V-84H140C148 -84 150 -82 154 -76L162 -58Z" fill="{sombre}"/>{damier}'
            f'<path d="M96 -94h26v-11h-26Z" fill="{R if rouge else corps}" stroke="{sombre}" stroke-width="2.4"/>'
            + "".join(f'<path d="M{a - 27} -16A27 27 0 0 1 {a + 27} -16" fill="{sombre}"/><circle cx="{a}" cy="-16" r="19" fill="{sombre}" stroke="{corps}" stroke-width="1.6"/><circle cx="{a}" cy="-16" r="8" fill="{corps}"/>' for a in (44, 158))
            + (f'<text x="104" y="-22" text-anchor="middle" font-family="Anton" font-size="24" fill="{sombre}">{numero}</text>' if numero else "") + "</g>")


# ------------------------------------------------------------------ D1
def _pont():
    cables = "".join(f'<path d="M{x} {96 + abs(x - 175) ** 1.7 / 105:.0f}V172" stroke="{N}" stroke-width="1.5"/>' for x in range(62, 300, 13))
    return (f'<svg viewBox="0 0 350 440" xmlns="http://www.w3.org/2000/svg"><rect width="350" height="440" fill="#8d8a86"/><path d="M0 0H350V150H0Z" fill="#55524f"/>'
            f'<path d="M46 40h14V230h-14ZM290 40h14V230h-14Z" fill="{N}"/><path d="M0 96Q28 60 53 46Q175 152 297 46Q322 60 350 96" fill="none" stroke="{N}" stroke-width="5"/>{cables}'
            f'<path d="M0 172H350V186H0Z" fill="{N}"/><path d="M0 186H350V440H0Z" fill="#e9e6e0"/><path d="M0 250Q90 226 190 240T350 232V440H0Z" fill="{B}"/>'
            f'<path d="M96 440L150 246H206L268 440Z" fill="#d3cfc8"/>'
            + "".join(f'<g transform="translate({x} 330)"><path d="M0 0H92V16H0Z" fill="{B}" stroke="{N}" stroke-width="3"/>' + "".join(f'<path d="M{8 + i * 22} 0h12l-8 16h-12Z" fill="{N}"/>' for i in range(4)) + f'<path d="M12 16V64M80 16V64" stroke="{N}" stroke-width="5"/></g>' for x in (78, 182))
            + f'<circle cx="175" cy="318" r="26" fill="{B}" opacity=".5"/><path d="M168 306h14l4 24h-22Z" fill="{B}" stroke="{N}" stroke-width="3"/><path d="M170 306q5 -10 10 0" fill="none" stroke="{N}" stroke-width="3"/>'
            + f'<path d="M36 398q8 -14 22 -12h22q10 0 12 -10l8 4q0 12 -8 18v18h-5v-14H58v14h-5v-16q-10 2 -17 -2Z" fill="{N}"/>' + _flocons(110, 350, 430) + "</svg>")


def d1(t, h):
    annonces = "".join(f'<p class="annonce">{t(k)}</p>' for k in ("j_p1", "j_p2", "j_p3"))
    return page(f'''
<div class="titre">{t("journal")}</div>
<div class="date"><span>{t("j_no")}</span><span>{t("j_date")}</span><span>{t("j_prix")}</span></div>
<h1>{t("j_titre")}</h1>
<p class="sous">{t("j_sous")}</p>
<div class="une-grille">
<div><p class="lettrine">{t("j_a1")}</p><p>{t("j_a2")}</p><p>{t("j_a3")}</p></div>
<figure>{_pont()}<figcaption>{t("j_leg")}</figcaption></figure>
<div><h2>{t("j_b")}</h2><p>{t("j_b1")}</p><p>{t("j_b2")}</p></div></div>
<div class="bas">
<div><h2>{t("j_c")}</h2><p>{t("j_c1")}</p><h2 style="margin-top:4mm">{t("j_m")}</h2><p>{t("j_m1")}</p></div>
<div><div class="pub"><b style="font-size:{min(17, 160 / len(t("j_pub0"))):.3g}pt">{t("j_pub0")}</b><svg viewBox="0 0 210 112" style="width:88%;margin:2mm auto">{_taxi(5, 108, 1, "", B, N)}</svg><p>{t("j_pub1")}</p><p>{t("j_pub2")}</p></div></div>
<div><h2>{t("j_p")}</h2>{annonces}</div></div>''', "journal")


# ------------------------------------------------------------------ D2
def d2(t, h):
    champs = "".join(f"<div><dt>{t(a)}</dt><dd>{t(a + '2')}</dd></div>" for a in ("m_nom", "m_lieu", "m_vu", "m_heure", "m_cause", "m_signe", "m_lutte"))
    return page(f'''<h1>{t("m_titre")}</h1><p style="text-align:center;margin:1mm 0 9mm">{t("m_no")}</p><dl class="champs">{champs}</dl>
<h3 style="font:700 12pt 'Old Standard TT';margin-top:9mm">{t("m_obs")}</h3><p>{t("m_o1")}</p><p style="margin-top:4mm">{t("m_o2")}</p><p style="margin-top:4mm"><b>{t("m_o3")}</b></p>
<p style="margin-top:15mm;font:italic 12pt 'Old Standard TT'">{t("m_dr")}</p><p style="font:21pt/1 'Homemade Apple';margin-top:4mm">A. Lorme</p>
<div class="cachet" style="right:24mm;bottom:40mm">{t("m_cachet")}</div>''', "officiel")


# ------------------------------------------------------------------ D3
def plan(t):
    def texte(x, y, s, taille=15, police="Limelight", c=N, angle=0, ancre="middle"):
        return f'<text x="{x}" y="{y}" text-anchor="{ancre}" font-family="{police}" font-size="{taille}" fill="{c}"{f" transform=\'rotate({angle} {x} {y})\'" if angle else ""}>{s}</text>'

    def juste(x, y, s, place, taille=16, **reste):
        return texte(x, y, s, min(taille, place / (len(s) * .68)), **reste)

    def voiture(x, y, n, c=B, a=0):
        return (f'<g transform="translate({x} {y}) rotate({a})"><rect x="-36" y="-17" width="72" height="34" rx="9" fill="{c}" stroke="{N}" stroke-width="2"/><rect x="-14" y="-13" width="34" height="26" rx="4" fill="none" stroke="{N}" stroke-width="1.6"/>'
                f'<text x="3" y="5" text-anchor="middle" font-family="Anton" font-size="14" fill="{N}">{n}</text></g>')

    murs = (f'<path d="M30 40H470V250M470 350V540H30V40M30 200H62M102 200H262M302 200H318M368 200H470M200 40V200M318 40V200" fill="none" stroke="{N}" stroke-width="7"/>'
            f'<path d="M470 250V350" stroke="{N}" stroke-width="3" stroke-dasharray="10 6"/><path d="M470 420V452" stroke="{B}" stroke-width="9"/><path d="M470 420L494 440" stroke="{N}" stroke-width="2"/>'
            f'<path d="M30 470H120V540" fill="none" stroke="{N}" stroke-width="4"/><path d="M318 200H368" stroke="{R}" stroke-width="5"/>')
    marches = "".join(f'<path d="M62 {206 + i * 6}H102" stroke="{N}" stroke-width="1.6"/>' for i in range(8))
    diner = (f'<path d="M620 130H760V420H620Z" fill="#f2efe8" stroke="{N}" stroke-width="6"/><path d="M620 210V320" stroke="{B}" stroke-width="7"/><path d="M620 210V320" stroke="{N}" stroke-width="1.6"/>'
             f'<path d="M700 160H726V330H700Z" fill="{B}" stroke="{N}" stroke-width="2"/>' + "".join(f'<circle cx="686" cy="{178 + i * 34}" r="7" fill="{B}" stroke="{N}" stroke-width="2"/>' for i in range(5))
             + f'<path d="M640 350H690V396H640Z" fill="{B}" stroke="{N}" stroke-width="2"/>')
    pas = "".join(f'<ellipse cx="{500 + i * 13}" cy="{436 - i * 7 + (i % 2) * 7}" rx="3.4" ry="2" fill="{N}"/>' for i in range(9))
    return (f'<svg viewBox="0 0 790 580" xmlns="http://www.w3.org/2000/svg" style="width:100%"><rect x="500" y="0" width="104" height="580" fill="#ece8e0"/>{"".join(_trait(f"M{x} 0V580", 1, "#b9b2a6") for x in (528, 540, 566, 578))}{murs}{marches}{diner}{pas}'
            + voiture(255, 340, 27, "#f3e3e3") + voiture(110, 280, 12) + voiture(110, 400, 31) + voiture(255, 470, 8) + voiture(395, 262, 5)
            + f'<path d="M262 331l20 18m0 -18l-20 18" stroke="{R}" stroke-width="5"/>'
            f'<path d="M190 506H330V528H190Z" fill="{B}" stroke="{N}" stroke-width="2"/><path d="M60 60H170V82H60Z" fill="{B}" stroke="{N}" stroke-width="2"/><circle cx="50" cy="160" r="13" fill="{N}"/><path d="M226 88H292V122H226Z" fill="{B}" stroke="{N}" stroke-width="2"/><path d="M290 50h20v22h-20Z" fill="{N}"/>'
            f'<rect x="376" y="76" width="76" height="36" rx="9" fill="none" stroke="{N}" stroke-width="2" stroke-dasharray="5 4"/>'
            + juste(115, 130, t("p_standard"), 150) + juste(259, 160, t("p_compta"), 104) + juste(394, 150, t("p_box"), 130) + juste(372, 420, t("p_garage"), 170, 24) + juste(690, 112, t("p_diner"), 170, 15)
            + texte(259, 522, t("p_etabli"), 12, "Courier Prime") + texte(75, 510, t("p_reserve"), 11.5, "Courier Prime") + texte(343, 222, t("p_cadenas"), 11.5, "Courier Prime", R)
            + texte(112, 232, t("p_escalier"), 11.5, "Courier Prime", ancre="start") + texte(486, 300, t("p_porte"), 12, "Courier Prime", angle=-90) + texte(462, 440, t("p_petite"), 11.5, "Courier Prime", ancre="end")
            + texte(556, 90, t("p_rue"), 13, "Limelight", angle=-90) + "</svg>")


def d3(t, h):
    return page(f'''<h1 style="font-size:23pt">{t("p_titre")}</h1><p class="mono" style="margin:2mm 0 9mm;font-size:9.6pt">{t("p_par")}</p>{plan(t)}
<p style="margin-top:8mm;font:15pt/1.5 'Homemade Apple'">{t("p_note")}</p><p style="text-align:right;margin-top:4mm;font:15pt 'Homemade Apple'">Perrin</p>''', "bloc")


# ------------------------------------------------------------------ D4, D5
def _prix(x, langue):
    return f"{x:.2f}" if langue == "en" else f"{x:.2f}".replace(".", ",")


def d4(t, h, langue):
    lignes = [("1820", "f_0", 48188, None), ("1835", "f_1", 48192, .55), ("1910", "f_2", 48195, .45), ("2005", "f_3", 48201, .80), ("2055", "f_4", 48208, .95), ("2140", "f_5", 48212, None)]
    corps = "".join(f'<tr><td>{h(a)}</td><td>{t(b)}</td><td>{f"{c:,}".replace(",", " ")}</td><td>{_prix(d, langue) if d else ""}</td></tr>' for a, b, c, d in lignes)
    return page(f'''<h1 style="font-size:24pt">{t("f_titre")}</h1><p class="mono" style="margin:2mm 0 8mm;font-size:10.4pt">{t("f_date")}</p>
<table class="registre"><tr><th>{t("f_h")}</th><th>{t("f_t")}</th><th>{t("f_c")}</th><th>{t("f_p")}</th></tr>{corps}</table>
<p style="margin-top:9mm;font:17pt/1.5 'Homemade Apple'">{t("f_n1")}</p><p style="margin-top:7mm;font:23pt/1.3 'Reenie Beanie'">{t("f_n2")}</p>''', "bloc teinte")


def d5(t, h):
    lignes = [("2035", "12", "r_1", "2110"), ("2040", "27", "r_2", "2140"), ("2050", "31", "r_3", "2125"), ("2205", "27", "r_4", "2250")]
    corps = "".join(f'<tr><td>{h(a)}</td><td>{b}</td><td>{t(c)}</td><td>{h(d)}</td></tr>' for a, b, c, d in lignes) + "<tr><td></td><td></td><td></td><td></td></tr>" * 4
    return page(f'''<h1 style="font-size:24pt">{t("r_titre")}</h1><p class="mono" style="margin:2mm 0 8mm;font-size:10.4pt">{t("r_date")}</p>
<table class="registre main"><tr><th>{t("f_h")}</th><th>{t("r_v")}</th><th>{t("r_ou")}</th><th>{t("r_r")}</th></tr>{corps}</table>
<p style="margin-top:6mm;font-style:italic">{t("r_bas")}</p>''', "bloc")


# ------------------------------------------------------------------ D6, D7
def d6(t, h):
    fiches = "".join(f'''<div class="rappel" style="transform:rotate({a}deg)"><div class="haut"><b>{t("q_tete")}</b><span>{t("q_bas")}</span></div>
<p class="n">{t(f"q_{i}n")}</p><p class="a">{t("q_appel")} <b>{h(heure)}</b></p><p class="m">{t(f"q_{i}")}</p></div>''' for i, heure, a in ((1, "2112", -.8), (2, "2204", .9), (3, "2250", -.5)))
    return page(fiches, "bloc sombre")


def d7(t, h, langue):
    def addition(titre, quand, lignes, note, a):
        total = sum(p or 0 for _, p in lignes)
        l = "".join(f'<div class="l"><span>{t(q)}</span><span>{_prix(p, langue) if p is not None else t("a_offert")}</span></div>' for q, p in lignes)
        return f'''<div class="addition" style="transform:rotate({a}deg)"><div class="c" style="font:15pt 'Limelight'">{t("a_tete")}</div><div class="c">{t("a_date")}</div><div class="c">{t(titre)}, {quand}</div><hr>{l}<hr><div class="l"><b>{t("a_total")}</b><b>{_prix(total, langue)}</b></div><p>{t(note)}</p></div>'''
    de_a = lambda a, b: f"{h(a)} - {h(b)}"
    return page('<div style="display:flex;gap:9mm;align-items:flex-start">'
                + addition("a_fond", de_a("2150", "2310"), [("a_cafe7", .35), ("a_encore", None), ("a_pain", .05)], "a_n1", -1.2)
                + addition("a_comptoir", de_a("2245", "2258"), [("a_tarte", .10), ("a_cafe1", .05)], "a_n2", 1.4) + "</div>", "bloc sombre")


# ------------------------------------------------------------------ D8
def d8(t, h, langue):
    lignes = [("t_1", .05), ("t_2", .05), ("t_3", 24.0)]
    corps = "".join(f"<tr><td>{t(k)}</td><td>{_prix(p, langue)}</td></tr>" for k, p in lignes)
    return page(f'''<div style="display:flex;justify-content:space-between;align-items:flex-start"><div><h1 style="font-size:22pt">{t("t_nom")}</h1><p>{t("t_sous")}</p></div><div style="text-align:right"><p>{t("t_no")}</p><p>{t("t_date")}</p></div></div>
<table style="margin:9mm 0 6mm">{corps}<tr><td><b>{t("t_tot")}</b></td><td><b>{_prix(24.10, langue)} $</b></td></tr></table>
<p style="font-style:italic">{t("t_bas")}</p><p style="margin-top:9mm;text-align:right">{t("t_par")} <span style="font:26pt/1 'La Belle Aurore'">A. Finch</span></p>''', "bloc facture teinte")


# ------------------------------------------------------------------ D9, D10
def d9(t, h):
    champs = "".join(f"<div><dt>{t(a)}</dt><dd>{t(a + '2')}</dd></div>" for a in ("c_d", "c_v", "c_c", "c_f", "c_b", "c_e", "c_i"))
    return page(f'''<h1>{t("c_titre")}</h1><p style="text-align:center;margin:1mm 0 9mm">{t("c_sous")}</p><dl class="champs">{champs}</dl>
<p style="margin-top:16mm;font:38pt/1 'Mrs Saint Delafield'">G. Halloran</p><div class="cachet" style="right:20mm;bottom:14mm">{t("c_cachet")}</div>''', "bloc officiel")


def d10(t, h):
    return page(f'''<h1 style="font-size:24pt">{t("b_titre")}</h1><p class="mono" style="margin:2mm 0 8mm">{t("b_date")}</p>
<div style="font:24pt/1.35 'Reenie Beanie'"><p>{t("b_v")}</p><p>{t("b_1")}</p><p>{t("b_2")}</p><p style="font-size:30pt">{t("b_3")}</p><p>{t("b_4")}</p><p style="text-align:right">J. M.</p></div>
<div style="position:absolute;left:98mm;top:74mm;padding:2mm 6mm 1mm;border:1.4mm solid var(--r);color:var(--r);font:700 40pt/1.1 'Courier Prime';transform:rotate(-13deg);opacity:.86">{t("b_non")}</div>
<p style="margin-top:8mm;color:#8d1420;font:30pt/1.1 'Mrs Saint Delafield'">{t("b_non2")}</p>''', "bloc teinte")


# ------------------------------------------------------------------ D11
def photo():
    """Aout 1932 : lui devant le 19, la main sur la portiere, et quelqu'un au volant. Un reflet mange son visage."""
    ciel = "".join(f'<path d="M0 {i * 22}H900" stroke="#cfcac1" stroke-width="{1 + i % 3}"/>' for i in range(11))
    danny = ('<g transform="translate(212 500)"><path d="M-40 -8L-30 -150H30L42 -8H10L2 -108L-8 -8Z" fill="#3a3734"/><path d="M-46 4h38v-14h-30ZM8 4h40q-2 -12 -16 -14h-24Z" fill="#171513"/>'
             '<path d="M-38 -268Q0 -290 38 -268L46 -146H-44Z" fill="#f1ede5" stroke="#171513" stroke-width="4"/><path d="M-12 -276L0 -250L12 -276M0 -250V-150" fill="none" stroke="#171513" stroke-width="3"/><path d="M-22 -272L-16 -148M22 -272L18 -148" stroke="#3a3734" stroke-width="9"/>'
             '<path d="M38 -264Q92 -240 132 -206L120 -188Q76 -210 34 -222Z" fill="#f1ede5" stroke="#171513" stroke-width="4"/><circle cx="130" cy="-196" r="13" fill="#d8d1c6" stroke="#171513" stroke-width="3"/>'
             '<path d="M-38 -262Q-66 -210 -44 -158L-26 -164Q-40 -206 -22 -240Z" fill="#f1ede5" stroke="#171513" stroke-width="4"/>'
             '<path d="M-13 -296h26v24h-26Z" fill="#b9b1a5"/><path d="M-32 -340C-34 -290 -16 -284 0 -284C18 -284 34 -294 32 -340Z" fill="#d8d1c6" stroke="#171513" stroke-width="4"/>'
             '<path d="M-38 -338C-44 -372 -20 -384 2 -384C28 -384 42 -366 36 -338L58 -330Q30 -326 -38 -332Z" fill="#3a3734" stroke="#171513" stroke-width="4"/>'
             '<path d="M-14 -322q4 -5 9 0M10 -322q4 -5 9 0" fill="none" stroke="#171513" stroke-width="4"/><path d="M-14 -304Q4 -288 20 -306" fill="#fff" stroke="#171513" stroke-width="3.4"/><path d="M32 -330q10 2 6 16l-8 4" fill="#b9b1a5"/></g>')
    taxi = _taxi(258, 520, 3.05, "19", "#e8e3d9", "#1d1b1a")
    volant = ('<g transform="translate(258 520) scale(3.05)"><path d="M78 -60C78 -72 84 -76 91 -76C99 -76 104 -70 104 -60Z" fill="#5d5853"/><circle cx="90" cy="-76" r="7" fill="#a39b8f"/><circle cx="76" cy="-66" r="8" fill="none" stroke="#a39b8f" stroke-width="1.8"/></g>')
    reflet = '<radialGradient id="eclat"><stop offset="0" stop-color="#fff"/><stop offset=".42" stop-color="#fff" stop-opacity=".92"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
    return (f'<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg" style="width:100%"><defs>{reflet}<pattern id="trame" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1" fill="#000" opacity=".16"/></pattern></defs>'
            f'<rect width="900" height="600" fill="#e4dfd6"/>{ciel}<path d="M0 240H900V330H0Z" fill="#a8a197"/>{"".join(_trait(f"M{(i * 97) % 880} {252 + i * 7}h{40 + i * 9 % 50}", 3, "#cfcac1") for i in range(10))}<path d="M0 318H900V600H0Z" fill="#c3bcb0"/>{"".join(_trait(f"M0 {350 + i * 46}H900", 3, "#8f887d") for i in range(6))}'
            f'<path d="M640 238V150M640 160L700 200M760 238V120M760 130L690 196" stroke="#6d665d" stroke-width="7"/><ellipse cx="560" cy="530" rx="330" ry="22" fill="#6d665d" opacity=".5"/>{taxi}{volant}{danny}'
            f'<circle cx="536" cy="286" r="62" fill="url(#eclat)"/><path d="M470 262L604 312M520 216L552 356" stroke="#fff" stroke-width="3" opacity=".8"/><rect width="900" height="600" fill="url(#trame)"/><rect width="900" height="600" fill="#6b4a2a" opacity=".07"/></svg>')


def d11(t, h):
    return page(f'''<div style="padding:7mm 7mm 5mm;background:#fbf8f1;box-shadow:0 0 0 .3mm #b9b2a6">{photo()}<p style="margin-top:5mm;font:20pt/1.3 'La Belle Aurore'">{t("o_1")}</p></div>''', "bloc sombre")


# ------------------------------------------------------------------ D12
def d12(t, h):
    gens = [("Otis Grady", "2150", "Homemade Apple", "O. Grady"), ("Lew Parker", "2150", "La Belle Aurore", "L. Parker"), ("Sol Katz", "2152", "Reenie Beanie", "S. Katz"), ("Pete Novak", "2152", "Homemade Apple", "P. N."),
            ("Ruben Diaz", "2155", "Mrs Saint Delafield", "R. Diaz"), ("Big Ed Malloy", "2155", "Reenie Beanie", "Big Ed"), ("Tom Hurley", "2158", "La Belle Aurore", "T. Hurley"), (t("s_jo"), "2245", "Reenie Beanie", "J. M.")]
    corps = "".join(f'<tr><td>{i + 1}</td><td>{n}</td><td>{h(a)}</td><td style="font:{26 if p == "Mrs Saint Delafield" else 17}pt/1 \'{p}\'">{s}</td></tr>' for i, (n, a, p, s) in enumerate(gens))
    return page(f'''<h1 style="font-size:24pt">{t("s_titre")}</h1><p class="mono" style="margin:2mm 0 8mm;font-size:10.4pt">{t("s_date")}</p>
<table class="registre"><tr><th></th><th>{t("s_n")}</th><th>{t("s_a")}</th><th>{t("s_s")}</th></tr>{corps}</table><p style="margin-top:6mm;font-style:italic">{t("s_bas")}</p>''', "bloc")


STYLE = """
.bloc { height: auto; padding: 13mm 14mm; }
.bloc .cachet { position: absolute; }
.sombre { background: #1a1816; }
.main td:nth-child(3) { font-family: "La Belle Aurore"; font-size: 16pt; }
.registre td:nth-child(3), .registre td:nth-child(4) { white-space: nowrap; }
.rappel { width: 150mm; margin: 0 auto 8mm; padding: 6mm 8mm 7mm; background: #f3e6ea; }
.rappel:nth-child(2) { background: #f6f0df; } .rappel:last-child { margin-bottom: 0; }
.rappel .haut { display: flex; justify-content: space-between; align-items: baseline; padding-bottom: 1.4mm; border-bottom: .4mm solid var(--n); font: 9.4pt "Courier Prime"; } .rappel .haut b { font: 15pt "Limelight"; }
.rappel .n { margin-top: 3mm; font: 700 12pt "Courier Prime"; } .rappel .a { margin-top: 1mm; font: 12pt "Courier Prime"; } .rappel .m { margin-top: 3mm; font: 21pt/1.2 "La Belle Aurore"; }
.addition { flex: 1; padding: 6mm 5mm; background: #f6f0df; font: 10.4pt/1.6 "Courier Prime"; } .addition .c { text-align: center; } .addition hr { margin: 2mm 0; border: 0; border-top: .3mm dashed var(--n); }
.addition .l { display: flex; justify-content: space-between; gap: 3mm; } .addition p { margin-top: 5mm; text-align: center; font: 11pt/1.5 "Homemade Apple"; }
.fiche-doigt { width: 92mm; height: auto; padding: 6mm 6mm 5mm; background: #efe6d0; } .fiche-doigt .haut { display: flex; justify-content: space-between; border-bottom: .4mm solid var(--n); padding-bottom: 1.4mm; font: 8.6pt "Courier Prime"; }
.fiche-doigt h2 { margin: 3.4mm 0 .6mm; font-size: 19pt; } .fiche-doigt .cadre { margin-top: 3mm; padding: 4mm; border: .3mm solid #8a8070; background: #f6efdc; } .fiche-doigt img { display: block; width: 62mm; margin: 0 auto; }
"""


def tous(langue):
    """Les douze pages, dans l'ordre."""
    t, h = dire(langue)
    return [d1(t, h), d2(t, h), d3(t, h), d4(t, h, langue), d5(t, h), d6(t, h), d7(t, h, langue), d8(t, h, langue), d9(t, h), d10(t, h), d11(t, h), d12(t, h)]


def fiche(langue, qui, nom, metier):
    """La fiche d'empreintes de quelqu'un."""
    t, _ = dire(langue)
    tampon = io.BytesIO()
    encre(qui).save(tampon, "PNG")
    return page(f'''<div class="haut"><span>{t("e_titre")}</span><span>39-2</span></div><h2>{nom}</h2><p class="mono" style="font-size:9.6pt">{metier}</p>
<div class="cadre"><img src="data:image/png;base64,{base64.b64encode(tampon.getvalue()).decode()}" alt=""></div><p class="mono" style="margin-top:2mm;text-align:center;font-size:9.4pt">{t("e_pouce")}</p>''', "fiche-doigt")


# ------------------------------------------------------------------ les indices
def _i(corps, fond=N):
    return _svg(corps, 200, 120, "dessin", fond)


def indice(k, langue):
    t, _ = dire(langue)
    if k == "I1":  # une roue au sec, et les autres dans leur flaque
        return _i(f'<path d="M0 84H200V120H0Z" fill="{B}"/><circle cx="62" cy="58" r="40" fill="{N}" stroke="{B}" stroke-width="3"/><circle cx="62" cy="58" r="17" fill="{B}"/><circle cx="62" cy="58" r="5" fill="{N}"/>'
                  + "".join(f'<path d="M{62 + 33 * cos(a):.1f} {58 + 33 * sin(a):.1f}L{62 + 38 * cos(a):.1f} {58 + 38 * sin(a):.1f}" stroke="{B}" stroke-width="2"/>' for a in [i * pi / 12 for i in range(24)])
                  + f'<ellipse cx="156" cy="100" rx="40" ry="9" fill="{N}"/><ellipse cx="150" cy="98" rx="20" ry="3" fill="{B}"/><circle cx="156" cy="66" r="28" fill="{N}" stroke="{B}" stroke-width="2.4"/><circle cx="156" cy="66" r="11" fill="{B}"/>'
                  + "".join(f'<path d="M{x} {y}q-3 5 0 6q3 -1 0 -6Z" fill="{R}"/>' for x, y in ((134, 40), (181, 46), (170, 30))))
    if k == "I2":  # deux crics
        def cric(x, e, c):
            return (f'<g transform="translate({x} 108) scale({e})"><path d="M-30 0H30L22 -12H-22Z" fill="{c}"/><path d="M-13 -12L-9 -52H9L13 -12Z" fill="{c}"/><path d="M-5 -52V-74H5V-52" fill="{N}" stroke="{c}" stroke-width="3"/><path d="M-15 -74H15V-82H-15Z" fill="{R}"/><path d="M9 -34L58 -48" stroke="{c}" stroke-width="6"/><circle r="5" cy="-30" fill="{N}"/></g>')
        return _i(f'<path d="M0 12H200V26H0Z" fill="{B}"/><path d="M0 108H200" stroke="{B}" stroke-width="2"/>' + cric(58, 1, B) + cric(138, .86, G))
    if k == "I3":  # le compteur, et le prix reste baisse
        chiffres = "".join(f'<rect x="{30 + i * 28}" y="22" width="25" height="36" rx="3" fill="{B if i < 4 else R}"/><text x="{42.5 + i * 28}" y="50" text-anchor="middle" font-family="Courier Prime" font-weight="700" font-size="30" fill="{N if i < 4 else B}">{c}</text>' for i, c in enumerate("48218"))
        return _i(f'<rect x="20" y="12" width="160" height="56" rx="10" fill="none" stroke="{B}" stroke-width="3"/>{chiffres}<path d="M52 76H148V112H52Z" fill="{B}"/><path d="M58 82H142V106H58Z" fill="{N}"/><text x="100" y="101" text-anchor="middle" font-family="Courier Prime" font-weight="700" font-size="20" fill="{B}">$2.10</text><path d="M148 88L176 78V70H164" fill="none" stroke="{B}" stroke-width="5"/>')
    if k == "I4":  # la flasque
        doigts = "".join(f'<ellipse cx="{x}" cy="{y}" rx="7" ry="10" fill="none" stroke="{N}" stroke-width="1.6" transform="rotate({a} {x} {y})"/><ellipse cx="{x}" cy="{y}" rx="3.4" ry="5.4" fill="none" stroke="{N}" stroke-width="1.4" transform="rotate({a} {x} {y})"/>' for x, y, a in ((84, 60, -20), (112, 52, 8), (126, 72, 14)))
        return _i(f'<g transform="translate(16 13) rotate(-8 84 50) scale(.84)"><path d="M62 26C88 18 120 18 144 26C152 52 152 84 144 108C118 114 88 114 62 108C54 84 54 52 62 26Z" fill="{B}"/><path d="M92 6H114V20H92Z" fill="{R}"/><path d="M96 2H110V8H96Z" fill="{B}"/><path d="M68 34C64 58 64 80 70 102" fill="none" stroke="{N}" stroke-width="3"/>{doigts}</g>')
    if k == "I5":  # la manette, sous le volant
        return _i(f'<ellipse cx="74" cy="56" rx="62" ry="50" fill="none" stroke="{B}" stroke-width="9"/><circle cx="74" cy="56" r="13" fill="{B}"/><path d="M74 56L18 34M74 56L130 34M74 56V106" stroke="{B}" stroke-width="6"/>'
                  f'<path d="M86 66L160 88" stroke="{G}" stroke-width="7"/><circle cx="166" cy="90" r="13" fill="{R}"/><ellipse cx="166" cy="90" rx="5" ry="7.4" fill="none" stroke="{B}" stroke-width="1.6"/><ellipse cx="166" cy="90" rx="2" ry="3.6" fill="none" stroke="{B}" stroke-width="1.4"/><path d="M180 58A66 66 0 0 1 184 112" fill="none" stroke="{B}" stroke-width="2" stroke-dasharray="4 4"/>')
    if k == "I6":  # le casque, devant les huit lampes
        return _i("".join(f'<circle cx="{25 + i * 21.5}" cy="18" r="7" fill="{R if i == 2 else N}" stroke="{B}" stroke-width="2"/><path d="M{25 + i * 21.5} 29v8" stroke="{B}" stroke-width="2"/>' for i in range(8))
                  + f'<path d="M62 88C56 30 144 30 138 88" fill="none" stroke="{B}" stroke-width="6"/><rect x="50" y="72" width="22" height="36" rx="10" fill="{B}"/><rect x="128" y="72" width="22" height="36" rx="10" fill="{B}"/><path d="M128 98C112 116 98 112 92 104" fill="none" stroke="{B}" stroke-width="3.4"/><path d="M84 98l12 2l-3 11l-11 -3Z" fill="{B}"/><path d="M61 108C56 122 20 110 0 116" fill="none" stroke="{G}" stroke-width="3"/>')
    if k == "I7":  # l'escalier de fer
        marches = "".join(f'<path d="M{24 + i * 17} {108 - i * 10.6:.1f}h22v4h-22Z" fill="{B}"/>' for i in range(9))
        return _i(f'{marches}<path d="M20 112L186 8M44 116L200 18" stroke="{B}" stroke-width="3"/><path d="M14 74L164 -20" stroke="{B}" stroke-width="4"/>' + "".join(f'<path d="M{24 + i * 32} {68 - i * 20}V{108 - i * 20}" stroke="{B}" stroke-width="2"/>' for i in range(5))
                  + f'<g transform="translate(128 120) scale(.62)"><path d="M0 0V-26Q4 -40 26 -42L40 -62H92L104 -42Q116 -40 116 0Z" fill="{G}"/><circle cx="26" cy="-4" r="14" fill="{N}"/><path d="M46 -44L54 -56H66V-44ZM72 -44V-56H86L92 -44Z" fill="{N}"/></g><circle cx="138" cy="103" r="3" fill="{R}"/>')
    if k == "I8":  # la grande porte, vue du comptoir
        return _i(f'<path d="M14 8H186V84H14Z" fill="{B}"/><path d="M22 16H178V76H22Z" fill="{N}"/><path d="M62 30H138V76H62Z" fill="{G}"/>' + "".join(f'<path d="M62 {38 + i * 8}H138" stroke="{N}" stroke-width="1.6"/>' for i in range(5))
                  + f'<path d="M92 20H108L116 30H84Z" fill="{R}"/>' + _flocons(34, 200, 70) + f'<path d="M100 8V84" stroke="{B}" stroke-width="4"/><path d="M0 92H200V100H0Z" fill="{B}"/><path d="M150 92V78H166V92ZM166 81q8 1 0 8" fill="{B}" stroke="{N}" stroke-width="1.4"/><path d="M153 73q3 -5 0 -9M161 73q3 -5 0 -9" fill="none" stroke="{B}" stroke-width="1.6"/>')
    if k == "I9":  # le coffre ouvert, et vide
        s = t("i_caisse")
        return _i(f'<path d="M44 10H136V110H44Z" fill="{B}"/><path d="M52 18H128V102H52Z" fill="{N}"/><path d="M52 60H128V65H52Z" fill="{B}"/><path d="M136 10L186 22V116L136 110Z" fill="{G}"/><circle cx="160" cy="66" r="11" fill="none" stroke="{B}" stroke-width="3"/><path d="M160 50V82M146 62L174 70" stroke="{B}" stroke-width="3"/>'
                  f'<path d="M58 74H122V92H58Z" fill="{B}"/><text x="90" y="82" text-anchor="middle" font-family="Courier Prime" font-weight="700" font-size="{min(6.4, 100 / len(s)):.3g}" fill="{N}">{s}</text><text x="90" y="90" text-anchor="middle" font-family="Courier Prime" font-weight="700" font-size="7" fill="{R}">4000 $</text><path d="M28 40q8 -8 14 0l-2 26h-10Z" fill="none"/>')
    if k == "I10":  # l'epave
        return _i(f'<path d="M0 104H200" stroke="{B}" stroke-width="2"/><path d="M14 102L10 76L44 66L40 52L66 58L78 34L104 30V102Z" fill="{B}"/><path d="M74 58L84 40L98 38V58Z" fill="{N}"/><path d="M28 72L42 84M50 62L40 74L58 80" stroke="{N}" stroke-width="2.4" fill="none"/>'
                  f'<path d="M104 24C140 18 182 36 190 104H98C104 80 100 50 104 24Z" fill="{G}"/><path d="M118 30C112 60 116 84 110 104M144 32C146 60 138 84 146 104M168 48C164 70 172 90 168 104" fill="none" stroke="{N}" stroke-width="2"/><circle cx="46" cy="96" r="15" fill="{N}" stroke="{B}" stroke-width="3"/><circle cx="86" cy="80" r="11" fill="{N}"/><text x="86" y="85" text-anchor="middle" font-family="Anton" font-size="13" fill="{B}">19</text><path d="M8 88l-8 6M6 80l-6 -4" stroke="{R}" stroke-width="3"/>')
    if k == "I11":  # le tuyau, un bout noir, l'autre aplati
        return _i("".join(f'<ellipse cx="96" cy="{86 - i * 11}" rx="{62 - i * 3}" ry="{19 - i}" fill="none" stroke="{B}" stroke-width="8"/><ellipse cx="96" cy="{86 - i * 11}" rx="{62 - i * 3}" ry="{19 - i}" fill="none" stroke="{N}" stroke-width="1.4"/>' for i in range(4))
                  + f'<path d="M150 44C176 30 178 60 190 50" fill="none" stroke="{B}" stroke-width="9"/><path d="M182 40L200 44L196 60L184 58Z" fill="{R}"/><path d="M44 54C20 46 26 24 8 22" fill="none" stroke="{B}" stroke-width="9"/><path d="M0 14H14V30H0Z" fill="{B}"/><path d="M0 20H14M0 24H14" stroke="{N}" stroke-width="1.6"/>')
    if k == "I12":  # les tickets du cynodrome
        s = t("i_chien")
        def ticket(x, y, a, c):
            dents = "".join(f"L{42 + (i % 2) * 5} {-18 + i * 6}" for i in range(7))
            return (f'<g transform="translate({x} {y}) rotate({a})"><path d="M-44 -18H42{dents}H-44Z" fill="{c}"/><g fill="none" stroke="{N}" stroke-linecap="round" stroke-linejoin="round"><path d="M-17 3Q-6 8 4 4T20 3" stroke-width="7"/><path d="M-18 2L-25 -2" stroke-width="4.4"/><path d="M-25 -2L-33 0M-24 -4l3 -3" stroke-width="2.6"/><path d="M-17 5L-29 8L-35 13M-13 7L-22 12L-27 13M19 5L24 11L33 13M16 6L18 12L25 14M22 2Q30 2 35 -3" stroke-width="2"/></g><text x="0" y="-9" text-anchor="middle" font-family="Courier Prime" font-weight="700" font-size="{min(8, 110 / len(s)):.3g}" fill="{R if c == B else N}">{s}</text></g>')
        return _i(ticket(60, 30, -12, G) + ticket(142, 38, 10, G) + ticket(56, 78, 8, B) + ticket(138, 86, -8, B))
    raise KeyError(k)
