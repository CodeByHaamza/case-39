"""Les documents et les indices de l'affaire 3, dans les six langues. Les mots sont dans langues/trois.py.

Meme papier et memes polices que les deux autres affaires (style.css). Une page par document, une petite gravure par indice.
documents_jeu.py en fait des images.
"""
from math import cos, pi, sin

from decors import B, G, N, R, _svg, _trait
from documents import page
from documents_2 import _flocons, _prix
from langues.trois import dire

PAPIER = "#f6f0df"


def _texte(x, y, s, taille=15, police="Limelight", c=N, angle=0, ancre="middle", place=None):
    """Un mot dans un dessin. Avec une place, il retrecit pour y tenir."""
    if place:
        taille = min(taille, place / (len(s) * .68))
    tourne = f' transform="rotate({angle} {x} {y})"' if angle else ""
    return f'<text x="{x}" y="{y}" text-anchor="{ancre}" font-family="{police}" font-size="{taille:.3g}" fill="{c}"{tourne}>{s}</text>'


def _cercle(r, n, cx=0, cy=0, depart=-pi / 2):
    return [(cx + r * cos(depart + i * 2 * pi / n), cy + r * sin(depart + i * 2 * pi / n)) for i in range(n)]


# ------------------------------------------------------------------ D1
def _facade():
    """La photo de la une : la facade de brique, l'escalier de fer, et une fenetre restee ouverte."""
    briques = "".join(f'<path d="M{(r % 2) * 9 + c * 18} {r * 9}h16" stroke="#4a4642" stroke-width="1.2"/>' for r in range(48) for c in range(-1, 20))

    def fenetre(x, y, allumee=False, ouverte=False):
        fond = B if allumee else "#0c0b0a"
        haut = f'<path d="M{x} {y}h52v78h-52Z" fill="{fond}" stroke="#d8d2c4" stroke-width="4"/>'
        chassis = f'<path d="M{x} {y + (14 if ouverte else 39)}h52M{x + 26} {y}v{14 if ouverte else 78}" stroke="#d8d2c4" stroke-width="3"/>'
        rideau = f'<path d="M{x + 8} {y + 14}q14 20 -2 62h14q10 -30 -2 -62Z" fill="#8a8578"/>' if ouverte else ""
        return haut + rideau + chassis + f'<path d="M{x - 6} {y + 78}h64v8h-64Z" fill="#f6efdc"/>'

    def palier(y):
        barreaux = "".join(f'<path d="M{128 + i * 11} {y - 34}v34" stroke="#0c0b0a" stroke-width="2.4"/>' for i in range(12))
        glace = "".join(f'<path d="M{126 + i * 13} {y + 6}l3 {10 + (i * 7) % 13}l3 -{10 + (i * 7) % 13}Z" fill="#f6efdc"/>' for i in range(10))
        return f'<path d="M122 {y}h138v7h-138Z" fill="#0c0b0a"/><path d="M122 {y - 36}h138" stroke="#0c0b0a" stroke-width="5"/>{barreaux}<path d="M120 {y - 41}h142v5h-142Z" fill="#f6efdc"/>{glace}'

    echelle = "".join(f'<path d="M{148 + i * 5.4:.1f} {262 - i * 15}h22" stroke="#0c0b0a" stroke-width="3"/>' for i in range(9))
    bas = "".join(f'<path d="M232 {330 + i * 14}h22" stroke="#0c0b0a" stroke-width="3"/>' for i in range(7))
    return (f'<svg viewBox="0 0 350 430" xmlns="http://www.w3.org/2000/svg"><rect width="350" height="430" fill="#6f6a60"/>{briques}<path d="M0 0H350V18H0Z" fill="#2a2724"/><path d="M0 18H350v9q-14 8 -26 0q-20 12 -40 1q-26 10 -48 0q-24 13 -52 0q-30 9 -52 -1q-24 13 -50 1q-20 8 -34 0q-24 9 -48 0Z" fill="#f6efdc"/>'
            + fenetre(36, 62) + fenetre(164, 62, ouverte=True) + fenetre(272, 62) + fenetre(36, 220, allumee=True) + fenetre(164, 220) + fenetre(272, 220)
            + f'<path d="M0 0L350 0L350 430L210 430Z" fill="#0c0b0a" opacity=".16"/>' + palier(160) + palier(318)
            + f'<path d="M144 276L196 132M166 276L218 132" stroke="#0c0b0a" stroke-width="4"/>{echelle}<path d="M230 322V424M256 322V424" stroke="#0c0b0a" stroke-width="4"/>{bas}'
            + f'<path d="M0 404q60 -16 130 -6t140 2t80 -4V430H0Z" fill="#f6efdc"/><path d="M40 404V362h26v42M74 404V370h22v34" fill="#2a2724" stroke="#0c0b0a" stroke-width="2"/><path d="M36 360h34v-6h-34ZM71 368h28v-6h-28Z" fill="#8a8578"/>'
            + _flocons(70, 350, 430, "#f6efdc", 5) + "</svg>")


def _brioches():
    """La reclame de la boulangerie : deux petits pains, une fournee, et le cochon."""
    pain = lambda x, y: f'<path d="M{x - 26} {y}q0 -22 26 -22t26 22Z" fill="{B}" stroke="{N}" stroke-width="3"/><path d="M{x - 13} {y - 6}q3 -8 9 -9M{x + 3} {y - 5}q3 -8 9 -8" fill="none" stroke="{N}" stroke-width="2.4"/>'
    return (f'<svg viewBox="0 0 210 92" style="width:88%;margin:2mm auto">{pain(40, 80)}{pain(82, 80)}{pain(61, 59)}<path d="M8 82H204" stroke="{N}" stroke-width="4"/>'
            f'<path d="M34 24q-6 -8 0 -16M60 20q-6 -8 0 -16M86 24q-6 -8 0 -16" fill="none" stroke="{N}" stroke-width="2.4"/>'
            f'<g transform="translate(160 56)"><path d="M-30 22V8Q-34 -20 0 -20Q26 -20 28 -4L36 0V10L27 12V22H17V14H-14V22Z" fill="{N}"/><path d="M12 -16l4 -10l8 10Z" fill="{N}"/><circle cx="20" cy="-5" r="2.2" fill="{B}"/><path d="M-31 -4q-9 -2 -6 -9q4 -2 4 4" fill="none" stroke="{N}" stroke-width="3"/></g></svg>')


def d1(t, h):
    annonces = "".join(f'<p class="annonce">{t(k)}</p>' for k in ("j_p1", "j_p2", "j_p3"))
    return page(f'''
<div class="titre">{t("journal")}</div>
<div class="date"><span>{t("j_no")}</span><span>{t("j_date")}</span><span>{t("j_prix")}</span></div>
<h1>{t("j_titre")}</h1>
<p class="sous">{t("j_sous")}</p>
<div class="une-grille">
<div><p class="lettrine">{t("j_a1")}</p><p>{t("j_a2")}</p><p>{t("j_a3")}</p></div>
<figure>{_facade()}<figcaption>{t("j_leg")}</figcaption></figure>
<div><h2>{t("j_b")}</h2><p>{t("j_b1")}</p><p>{t("j_b2")}</p></div></div>
<div class="bas">
<div><h2>{t("j_c")}</h2><p>{t("j_c1")}</p><h2 style="margin-top:4mm">{t("j_m")}</h2><p>{t("j_m1")}</p></div>
<div><div class="pub"><b style="font-size:{min(17, 160 / len(t("j_pub0"))):.3g}pt">{t("j_pub0")}</b>{_brioches()}<p>{t("j_pub1")}</p><p>{t("j_pub2")}</p></div></div>
<div><h2>{t("j_p")}</h2>{annonces}</div></div>''', "journal")


# ------------------------------------------------------------------ D2
def _champs(t, cles):
    return "".join(f"<div><dt>{t(a)}</dt><dd>{t(a + '2')}</dd></div>" for a in cles)


def d2(t, h):
    return page(f'''<h1>{t("r_titre")}</h1><p style="text-align:center;margin:1mm 0 9mm">{t("r_no")}</p><dl class="champs">{_champs(t, ("r_nom", "r_lieu", "r_appel", "r_site", "r_med", "r_temps"))}</dl>
<h3 style="font:700 12pt 'Old Standard TT';margin-top:9mm">{t("r_obs")}</h3><p>{t("r_o1")}</p><p style="margin-top:4mm">{t("r_o2")}</p><p style="margin-top:4mm"><b>{t("r_o3")}</b></p>
<p style="margin-top:15mm;font:italic 12pt 'Old Standard TT'">{t("r_sgt")}</p><p style="font:30pt/1 'Reenie Beanie';margin-top:4mm">W. Mott</p>
<div class="cachet" style="right:24mm;bottom:40mm">{t("r_cachet")}</div>''', "officiel")


# ------------------------------------------------------------------ D3
def plan(t):
    mur = lambda d, w=7, c=N: f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}"/>'

    def porte(x, y, dx, dy, c=N):
        """Un trou dans le mur, et le battant entrouvert."""
        return mur(f"M{x} {y}l{dx} {dy}", 10, "#fffdf7") + mur(f"M{x} {y}l{dx * .72 + dy * .62:.1f} {dy * .72 + dx * .62:.1f}", 2.4, c)

    chaise = lambda x, y: f'<rect x="{x - 8}" y="{y - 8}" width="16" height="16" rx="3" fill="{B}" stroke="{N}" stroke-width="2"/>'
    lit = lambda x, y, l, n: (f'<rect x="{x}" y="{y}" width="{l}" height="84" fill="{B}" stroke="{N}" stroke-width="2.4"/><path d="M{x} {y + 30}h{l}" stroke="{N}" stroke-width="1.6"/>'
                              + "".join(f'<rect x="{x + 5 + i * (l - 4) / n:.1f}" y="{y + 6}" width="{(l - 4) / n - 7:.1f}" height="17" rx="5" fill="none" stroke="{N}" stroke-width="1.6"/>' for i in range(n)))
    marches = "".join(f'<path d="M{34 + i * 10} 452V536" stroke="{N}" stroke-width="1.6"/>' for i in range(9))
    fer = "".join(f'<path d="M{648 + i * 9} 300V388" stroke="{N}" stroke-width="1.5"/>' for i in range(7)) + f'<path d="M644 298H708V390H644Z" fill="none" stroke="{N}" stroke-width="3"/><path d="M660 390V500M684 390V500" stroke="{N}" stroke-width="3"/>' + "".join(f'<path d="M660 {402 + i * 13}H684" stroke="{N}" stroke-width="2"/>' for i in range(8))
    pas = "".join(f'<ellipse cx="{74 + i * 31}" cy="{562 + (i % 2) * 8}" rx="4.6" ry="2.6" fill="{R}"/>' for i in range(19)) + "".join(f'<ellipse cx="{668 + (i % 2) * 9}" cy="{550 - i * 15}" rx="2.6" ry="4.6" fill="{R}"/>' for i in range(3))
    anders = "".join(f'<circle cx="{x}" cy="{y}" r="9" fill="{B}" stroke="{N}" stroke-width="1.8"/><path d="M{x} {y - 5}V{y}L{x + 4} {y + 2}" fill="none" stroke="{N}" stroke-width="1.4"/>' for x, y in ((394 + i * 31, 60) for i in range(8)))
    return (f'<svg viewBox="0 0 790 590" xmlns="http://www.w3.org/2000/svg" style="width:100%"><rect x="640" y="0" width="150" height="590" fill="#ece8e0"/>'
            # les cinq pieces
            + mur("M30 40H636V540H30Z") + mur("M30 210H636") + mur("M190 40V210") + mur("M372 40V210") + mur("M440 210V540") + mur("M128 210V540") + mur("M30 446H128", 4)
            # la cuisine, la petite chambre
            + porte(190, 110, 0, 44) + porte(250, 210, 46, 0) + porte(128, 330, 0, 48) + porte(440, 420, 0, 46)
            + f'<path d="M386 210H430" stroke="{R}" stroke-width="7"/>'
            + lit(46, 58, 52, 2) + f'<rect x="212" y="50" width="62" height="34" fill="{B}" stroke="{N}" stroke-width="2.4"/><circle cx="228" cy="67" r="8" fill="none" stroke="{N}" stroke-width="1.8"/><circle cx="256" cy="67" r="8" fill="none" stroke="{N}" stroke-width="1.8"/>'
            + f'<rect x="288" y="50" width="72" height="30" fill="{B}" stroke="{N}" stroke-width="2.4"/><rect x="296" y="55" width="30" height="20" rx="4" fill="none" stroke="{N}" stroke-width="1.8"/>'
            # le salon : la table et ses cinq chaises, la pendule, le poste
            + f'<rect x="222" y="352" width="126" height="66" rx="6" fill="{B}" stroke="{N}" stroke-width="2.6"/>' + "".join(chaise(x, y) for x, y in ((252, 338), (318, 338), (252, 432), (318, 432), (362, 385)))
            + f'<path d="M140 232H172V262H140Z" fill="{N}"/><circle cx="156" cy="247" r="9" fill="{B}"/><path d="M156 241V247L160 249" fill="none" stroke="{N}" stroke-width="1.6"/>'
            + f'<rect x="396" y="494" width="34" height="24" rx="4" fill="{N}"/><circle cx="413" cy="506" r="6" fill="{B}"/><rect x="352" y="488" width="32" height="34" rx="8" fill="{B}" stroke="{N}" stroke-width="2.4"/>'
            # la chambre, et la fenetre sur l'escalier
            + lit(470, 236, 78, 2) + f'<rect x="560" y="470" width="58" height="34" fill="{B}" stroke="{N}" stroke-width="2.4"/><circle cx="589" cy="487" r="7" fill="none" stroke="{N}" stroke-width="1.8"/>'
            + mur("M636 318V370", 10, "#fffdf7") + mur("M636 318V370", 2) + fer
            # la piece d'Anders, ses pendules, son etabli
            + anders + f'<rect x="530" y="148" width="92" height="30" fill="{B}" stroke="{N}" stroke-width="2.4"/>' + marches
            + f'<path d="M716 520h26v34h-26ZM748 526h22v28h-22Z" fill="{B}" stroke="{N}" stroke-width="2.4"/><path d="M712 518h34M745 524h28" stroke="{N}" stroke-width="4"/>' + pas
            # les mots
            + _texte(284, 296, t("p_salon"), 24, place=180) + _texte(281, 148, t("p_cuisine"), 18, place=150) + _texte(108, 190, t("p_soupente"), 13, place=130) + _texte(538, 440, t("p_chambre"), 18, place=150)
            + _texte(504, 122, t("p_anders"), 18, place=150) + _texte(434, 233, t("p_ferme"), 11.5, "Courier Prime", R, ancre="end", place=150) + _texte(79, 300, t("p_palier"), 14, place=88)
            + _texte(720, 190, t("p_cour"), 22, place=110) + _texte(724, 344, t("p_secours"), 12.5, "Courier Prime", angle=90, place=None)
            + _texte(140, 279, t("p_pendule"), 11.5, "Courier Prime", ancre="start") + _texte(413, 484, t("p_radio"), 11.5, "Courier Prime") + _texte(150, 586, t("p_passage"), 11.5, "Courier Prime", R, ancre="start") + "</svg>")


def d3(t, h):
    return page(f'''<h1 style="font-size:23pt">{t("p_titre")}</h1><p class="mono" style="margin:2mm 0 9mm;font-size:9.6pt">{t("p_par")}</p>{plan(t)}
<p style="margin-top:8mm;font:15pt/1.5 'Homemade Apple'">{t("p_note")}</p><p style="text-align:right;margin-top:4mm;font:15pt 'Homemade Apple'">Perrin</p>''', "bloc")


# ------------------------------------------------------------------ D4, D5
def d4(t, h):
    paye = ("", "", "18", "9", "18", "18")
    corps = "".join(f'<tr><td>{t(f"l_d{i}")}</td><td>{p}</td><td class="zero">0</td><td>{t(f"l_r{i}")}</td></tr>' for i, p in enumerate(paye, 1))
    return page(f'''<h1 style="font-size:24pt">{t("l_titre")}</h1><p class="mono" style="margin:2mm 0 8mm;font-size:10.4pt">{t("l_par")}</p>
<table class="registre loyers"><tr><th>{t("l_d")}</th><th>{t("l_p")}</th><th>{t("l_g")}</th><th>{t("l_r")}</th></tr>{corps}</table>''', "bloc teinte")


def d5(t, h, langue):
    lignes = [("2012", "f_1", .05), ("2021", "f_2", .05), ("2025", "f_3", None), ("2040", "f_4", "")]
    corps = "".join(f'<div class="l"><span>{h(a)} {t(b)}</span><span>{"" if p == "" else t("f_offert") if p is None else _prix(p, langue)}</span></div>' for a, b, p in lignes)
    return page(f'''<div class="addition" style="width:118mm;margin:0 auto;transform:rotate(-1.1deg);padding:9mm 9mm;font-size:12.4pt"><div class="c" style="font:21pt 'Limelight'">{t("f_nom")}</div><div class="c">{t("f_sous")}</div><div class="c">{t("f_date")}</div><hr>
<div class="c" style="font:24pt/1.2 'La Belle Aurore'">{t("f_qui")}</div><p style="margin:1mm 0 3mm;font:12.4pt 'Courier Prime'">{h("2010")} - {h("2040")}</p>{corps}<hr><div class="l"><b>{t("f_total")}</b><b>{_prix(.10, langue)}</b></div><p style="margin-top:7mm;font-size:13.5pt">{t("f_note")}</p></div>''', "bloc sombre")


# ------------------------------------------------------------------ D6, D7
def d6(t, h):
    boite = lambda mot, oui: f'<span style="margin-right:9mm"><span class="boite">{"X" if oui else ""}</span>{t(mot)}</span>'
    return page(f'''<h1 style="font-size:16pt">{t("s_titre")}</h1><p style="text-align:center;margin:1mm 0 9mm">{t("s_no")}</p><dl class="champs">{_champs(t, ("s_d", "s_q", "s_b", "s_h"))}<div><dt>{t("s_t")}</dt><dd>{boite("s_oui", False)}{boite("s_non", True)}</dd></div></dl>
<p style="margin-top:9mm;max-width:120mm"><b>{t("s_jure")}</b></p><p style="margin-top:7mm;font:italic 11pt 'Old Standard TT'">{t("s_par")}</p><p style="margin-top:6mm;font:26pt/1 'La Belle Aurore'">Erik Dahl</p>
<div class="cachet" style="right:18mm;bottom:12mm">{t("s_cachet")}</div>''', "bloc officiel")


def d7(t, h):
    nuits = [("k_1", "2057", "0510"), ("k_2", "2059", "0505"), ("k_3", "2058", "0512"), ("k_4", None, None), ("k_5", "2058", "0520")]
    poincon = lambda x, a: f'<span class="poincon" style="transform:rotate({a}deg)">{x}</span>'
    corps = "".join(f'<tr><td>{t(j)}</td>' + (f'<td>{poincon(h(e), -1.4 + i * .7)}</td><td>{poincon(h(s), 1.2 - i * .6)}</td>' if e else f'<td colspan="2" style="text-align:center">{t("k_repos")}</td>') + "</tr>" for i, (j, e, s) in enumerate(nuits))
    return page(f'''<div class="pointage"><span class="trou"></span><h1 style="font-size:{min(24, 400 / len(t("k_tete"))):.3g}pt;text-align:center">{t("k_tete")}</h1><p style="margin-top:4mm;text-align:center;font:700 14pt 'Courier Prime'">{t("k_carte")}</p><p style="margin:1mm 0 6mm;text-align:center;font:11pt 'Courier Prime'">{t("k_nuit")}</p>
<table class="registre"><tr><th>{t("k_j")}</th><th>{t("k_e")}</th><th>{t("k_s")}</th></tr>{corps}</table><p style="margin-top:8mm;color:#8d1420;font:26pt/1.1 'Reenie Beanie'">{t("k_note")}</p></div>''', "bloc sombre")


# ------------------------------------------------------------------ D8
def d8(t, h):
    return page(f'''<div class="kraft"><div class="marque">KESSLER</div><p>{t("n_1")}</p><p>{t("n_2")}</p><p>{t("n_3")}</p></div>''', "bloc sombre")


# ------------------------------------------------------------------ D9, D10
def d9(t, h):
    corps = "".join(f'<p style="margin-top:6mm">{t(k)}</p>' for k in ("t_1", "t_2", "t_3", "t_4", "t_5"))
    return page(f'''<div class="pli" style="top:33%"></div><div class="pli" style="top:66%"></div><div style="font:14.6pt/1.72 'Homemade Apple'"><p style="text-align:right">{t("t_date")}</p>{corps}<p style="margin-top:9mm;text-align:right;font-size:20pt">Anders Dahl</p></div>''', "bloc teinte")


def _sonnerie():
    """Le croquis d'Anders : le cadran et sa fleche a l'envers, et la roue qui compte les coups."""
    minutes = "".join(f'<path d="M{130 + 88 * cos(a):.1f} {110 + 88 * sin(a):.1f}L{130 + (76 if i % 5 == 0 else 83) * cos(a):.1f} {110 + (76 if i % 5 == 0 else 83) * sin(a):.1f}" stroke="{N}" stroke-width="{2.6 if i % 5 == 0 else 1}"/>' for i in range(60) for a in [i * pi / 30])
    heures = "".join(f'<text x="{130 + 62 * cos(a):.1f}" y="{116 + 62 * sin(a):.1f}" text-anchor="middle" font-family="Homemade Apple" font-size="14">{i or 12}</text>' for i in range(12) for a in [i * pi / 6 - pi / 2])
    # La roue de compte : un cran apres 1, 2, 3... coups, et de plus en plus loin.
    crans, total = [], 0
    for coups in range(1, 13):
        total += coups
        crans.append(total * 2 * pi / 78 - pi / 2)
    dents = "".join(f'<path d="M{420 + 84 * cos(a):.1f} {110 + 84 * sin(a):.1f}L{420 + 66 * cos(a):.1f} {110 + 66 * sin(a):.1f}" stroke="{N}" stroke-width="6"/>' for a in crans)
    chiffres = "".join(f'<text x="{420 + 52 * cos((a + b) / 2):.1f}" y="{114 + 52 * sin((a + b) / 2):.1f}" text-anchor="middle" font-family="Homemade Apple" font-size="{7.6 if i < 4 else 11}">{i + 1}</text>' for i, (a, b) in enumerate(zip([-pi / 2, *crans], crans)) if i > 1)
    return (f'<svg viewBox="0 0 530 226" xmlns="http://www.w3.org/2000/svg" style="width:100%;margin:5mm 0"><circle cx="130" cy="110" r="92" fill="none" stroke="{N}" stroke-width="2.6"/><circle cx="130" cy="110" r="97" fill="none" stroke="{N}" stroke-width="1"/>{minutes}{heures}'
            f'<path d="M130 110L109 62M130 110L128 34" stroke="{N}" stroke-width="4" stroke-linecap="round"/><circle cx="130" cy="110" r="5" fill="{N}"/>'
            f'<path d="M152 14A99 99 0 0 0 44 60" fill="none" stroke="{R}" stroke-width="4"/><path d="M34 76L40 52L58 68Z" fill="{R}"/><path d="M252 98l34 26M286 98l-34 26" stroke="{R}" stroke-width="5" stroke-linecap="round"/>'
            f'<circle cx="420" cy="110" r="84" fill="none" stroke="{N}" stroke-width="2.6"/><circle cx="420" cy="110" r="13" fill="none" stroke="{N}" stroke-width="2"/><circle cx="420" cy="110" r="4" fill="{N}"/>{dents}{chiffres}'
            f'<path d="M330 12Q372 10 {420 + 78 * cos(crans[10]):.0f} {110 + 78 * sin(crans[10]):.0f}" fill="none" stroke="{N}" stroke-width="5" stroke-linecap="round"/><circle cx="330" cy="12" r="6" fill="{N}"/></svg>')


def d10(t, h):
    return page(f'''<h1 style="font:26pt/1.2 'Homemade Apple'">{t("c_titre")}</h1><div style="font:13.6pt/1.66 'Homemade Apple'"><p style="margin-top:5mm">{t("c_1")}</p>{_sonnerie()}<p>{t("c_2")}</p>
<p style="margin-top:4mm;color:#8d1420">{t("c_3")}</p><p style="margin-top:4mm">{t("c_4")}</p><p style="text-align:right">A. D.</p></div>''', "bloc teinte")


# ------------------------------------------------------------------ D11, D12
def d11(t, h):
    lignes = "".join(f'<li{" class=suite" if i == 2 else ""}>{t(f"e_{i}")}</li>' for i in range(1, 9))
    return page(f'''<h1 style="font-size:22pt">{t("e_titre")}</h1><p class="mono" style="margin:2mm 0 7mm;font-size:9.8pt">{t("e_par")}</p><ul class="liste">{lignes}</ul><p style="text-align:right;margin-top:6mm;font:15pt 'Homemade Apple'">Perrin</p>''', "bloc")


def d12(t, h):
    corps = "".join(f'<p style="margin-top:6mm">{t(k)}</p>' for k in ("a_0", "a_1", "a_2", "a_3"))
    return page(f'''<div style="padding-bottom:4mm;border-bottom:.5mm solid var(--n);text-align:center"><h1 style="font-size:25pt;letter-spacing:.06em">{t("a_nom")}</h1><p style="font:italic 13pt 'Old Standard TT'">{t("a_sous")}</p></div>
<div style="margin-top:8mm;font:12.6pt/1.66 'Courier Prime'"><p style="text-align:right">{t("a_date")}</p>{corps}<p style="margin-top:8mm">{t("a_4")}</p></div><p style="margin-top:5mm;font:44pt/1 'Mrs Saint Delafield'">N. Abbott</p>''', "bloc")


STYLE = """
.bloc { height: auto; padding: 13mm 14mm; }
.bloc .cachet { position: absolute; }
.sombre { background: #1a1816; }
.journal { font-size: 13pt; }
.addition { background: #f6f0df; font: 10.4pt/1.6 "Courier Prime"; } .addition .c { text-align: center; } .addition hr { margin: 3mm 0; border: 0; border-top: .3mm dashed var(--n); }
.addition .l { display: flex; justify-content: space-between; gap: 5mm; } .addition p { text-align: center; font: 11pt/1.5 "Homemade Apple"; }
.loyers td:first-child { white-space: nowrap; } .loyers th { font-size: 11pt; line-height: 1.25; } .loyers td { height: 15mm; } .loyers td:nth-child(2) { text-align: center; font: 26pt/1 "La Belle Aurore"; } .loyers td:nth-child(4) { font: 19pt/1.1 "La Belle Aurore"; }
.loyers .zero { color: var(--r); text-align: center; font: 34pt/1 "La Belle Aurore"; }
.boite { display: inline-grid; place-items: center; width: 6mm; height: 6mm; margin-right: 2mm; border: .4mm solid var(--n); font: 700 15pt/1 "Courier Prime"; vertical-align: -1.2mm; }
.pointage { position: relative; width: 118mm; margin: 0 auto; padding: 17mm 10mm 9mm; background: #efe3c4; transform: rotate(.8deg); clip-path: polygon(7mm 0, 100% 0, 100% 100%, 0 100%, 0 7mm); } .pointage .registre td { height: 13mm; } .pointage .registre td:last-child { padding-left: 2mm; }
.trou { position: absolute; top: 6mm; left: 50%; width: 7mm; height: 7mm; margin-left: -3.5mm; border-radius: 50%; background: #1a1816; }
.poincon { display: inline-block; color: #3a2a55; font: 700 14pt/1 "Courier Prime"; }
.kraft { position: relative; padding: 24mm 13mm 17mm; overflow: hidden; background: #b48a58; clip-path: polygon(0 1.5%, 4% 0, 9% 1.8%, 15% .3%, 22% 1.6%, 29% 0, 37% 1.5%, 45% .4%, 53% 1.8%, 62% .2%, 70% 1.6%, 79% 0, 87% 1.7%, 94% .2%, 100% 1.4%, 100% 100%, 0 100%); }
.kraft::before { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, transparent 49.7%, rgba(60,30,5,.35) 50%, transparent 50.4%), linear-gradient(transparent 51.6%, rgba(60,30,5,.3) 52%, transparent 52.5%); }
.kraft .marque { position: absolute; right: 8mm; bottom: 6mm; color: rgba(80, 40, 10, .42); font: 30pt "Limelight"; transform: rotate(-4deg); }
.kraft p { position: relative; max-width: 150mm; color: #1a1208; font: 25pt/1.24 "Anton"; letter-spacing: .035em; } .kraft p + p { margin-top: 5mm; }
.liste li { position: relative; padding: 1.2mm 0 .4mm 10mm; border-bottom: .2mm solid #9fb0c8; font: 13.6pt/1.66 "Homemade Apple"; } .liste li::before { content: ""; position: absolute; top: 3.4mm; left: 1mm; width: 4mm; height: 4mm; border: .4mm solid var(--n); } .liste .suite { padding-left: 16mm; color: #8d1420; } .liste .suite::before { content: none; }
"""


def tous(langue):
    """Les douze pages, dans l'ordre."""
    t, h = dire(langue)
    return [d1(t, h), d2(t, h), d3(t, h), d4(t, h), d5(t, h, langue), d6(t, h), d7(t, h), d8(t, h), d9(t, h), d10(t, h), d11(t, h), d12(t, h)]


# ------------------------------------------------------------------ les indices
def _i(corps, fond=N):
    return _svg(corps, 200, 120, "dessin", fond)


def _cadran(cx, cy, r, h, m, trait=N, fond=B):
    """Un cadran a l'heure qu'on veut."""
    grande, petite = m * pi / 30 - pi / 2, (h % 12 + m / 60) * pi / 6 - pi / 2
    tirets = "".join(f'<path d="M{cx + r * .92 * cos(a):.1f} {cy + r * .92 * sin(a):.1f}L{cx + r * .76 * cos(a):.1f} {cy + r * .76 * sin(a):.1f}" stroke="{trait}" stroke-width="{r * .09:.1f}"/>' for i in range(12) for a in [i * pi / 6])
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fond}"/>{tirets}<path d="M{cx} {cy}L{cx + r * .68 * cos(grande):.1f} {cy + r * .68 * sin(grande):.1f}" stroke="{trait}" stroke-width="{r * .1:.1f}" stroke-linecap="round"/>'
            f'<path d="M{cx} {cy}L{cx + r * .46 * cos(petite):.1f} {cy + r * .46 * sin(petite):.1f}" stroke="{trait}" stroke-width="{r * .16:.1f}" stroke-linecap="round"/><circle cx="{cx}" cy="{cy}" r="{r * .1:.1f}" fill="{trait}"/>')


def indice(k, langue):
    t, _ = dire(langue)
    if k == "I1":  # la pendule : dix heures, et onze coups
        coups = "".join(f'<path d="M{132 + (i % 4) * 15} {30 + i // 4 * 26}v15" stroke="{R if i == 10 else B}" stroke-width="5" stroke-linecap="round"/>' for i in range(11))
        return _i(f'<path d="M34 120V30Q34 4 70 4T106 30V120Z" fill="{G}"/><path d="M40 120V31Q40 10 70 10T100 31V120Z" fill="{N}"/>{_cadran(70, 39, 25, 10, 0)}<path d="M50 72H90V120H50Z" fill="{G}"/><path d="M55 77H85V120H55Z" fill="{N}"/><path d="M70 72V102" stroke="{B}" stroke-width="2.4"/><circle cx="70" cy="106" r="9" fill="{B}"/>{coups}')
    if k == "I2":  # le poste, l'aiguille, et le parquet use
        ondes = "".join(f'<path d="M{150 + i * 12} {40 - i * 6}q{8 + i * 2} {12 + i * 6} 0 {24 + i * 12}" fill="none" stroke="{B}" stroke-width="2.6"/>' for i in range(3))
        lames = "".join(f'<path d="M0 {98 + i * 8}H200" stroke="{G}" stroke-width="1.4"/>' for i in range(3))
        return _i(f'<path d="M30 92V44Q30 8 86 8T142 44V92Z" fill="{B}"/><path d="M50 60V42Q50 22 86 22T122 42V60Z" fill="{N}"/>' + "".join(f'<path d="M{58 + i * 11.2:.1f} 24V60" stroke="{B}" stroke-width="3"/>' for i in range(6))
                  + f'<path d="M46 68H126V80H46Z" fill="{N}"/>' + "".join(f'<path d="M{52 + i * 8} 70v5" stroke="{B}" stroke-width="1.6"/>' for i in range(10)) + f'<path d="M109 67V82" stroke="{R}" stroke-width="3.4"/><circle cx="58" cy="87" r="3" fill="{N}"/><circle cx="114" cy="87" r="3" fill="{N}"/>{ondes}<path d="M0 93H200V120H0Z" fill="{N}"/><path d="M0 93H200" stroke="{B}" stroke-width="2.4"/>{lames}<ellipse cx="168" cy="106" rx="22" ry="7" fill="{B}"/>')
    if k == "I3":  # l'assiette, et l'amande sur le bord
        riz = "".join(f'<ellipse cx="{70 + (i * 29) % 30}" cy="{58 + (i * 17) % 19}" rx="3.4" ry="1.6" fill="{G}" transform="rotate({i * 47} {70 + (i * 29) % 30} {58 + (i * 17) % 19})"/>' for i in range(13))
        return _i(f'<circle cx="82" cy="62" r="50" fill="{B}"/><circle cx="82" cy="62" r="33" fill="none" stroke="{G}" stroke-width="2.4"/>{riz}<path d="M110 32q12 -8 16 3q-3 12 -14 9q-7 -5 -2 -12Z" fill="{R}"/><path d="M113 35q7 -4 10 0" fill="none" stroke="{N}" stroke-width="1.6"/>'
                  f'<path d="M14 20V104M9 20V42Q9 48 14 48T19 42V20" fill="none" stroke="{B}" stroke-width="3.4"/><path d="M14 48V104" stroke="{B}" stroke-width="5"/>'
                  f'<g transform="translate(166 78)"><path d="M-25 20V6Q-28 -18 0 -18Q20 -18 22 -4L29 -1V8L21 10V20H12V12H-11V20Z" fill="{B}"/><path d="M8 -14l4 -10l7 10Z" fill="{B}"/><circle cx="15" cy="-5" r="2" fill="{N}"/><path d="M-26 -3q-8 -2 -5 -8q4 -2 3 4" fill="none" stroke="{B}" stroke-width="2.6"/></g>')
    if k == "I4":  # la veste au clou, blanche jusqu'aux coudes
        poudre = "".join(f'<circle cx="{54 + (i * 37) % 92}" cy="{106 + (i * 5) % 9}" r="{.8 + i % 3 * .5:.1f}" fill="{B}"/>' for i in range(40))
        return _i(f'<circle cx="100" cy="10" r="4" fill="{B}"/><path d="M100 12L84 24H116Z" fill="none" stroke="{B}" stroke-width="2.4"/><path d="M84 22L64 30L44 78L62 86L72 58V98H128V58L138 86L156 78L136 30L116 22L100 38Z" fill="{G}"/><path d="M53 57L44 78L62 86L70 63Z" fill="{B}"/><path d="M147 57L156 78L138 86L130 63Z" fill="{B}"/>'
                  f'<path d="M100 38V98" stroke="{N}" stroke-width="2"/><path d="M84 22L92 46L100 38L108 46L116 22L100 33Z" fill="{N}"/>' + "".join(f'<circle cx="106" cy="{52 + i * 14}" r="2.2" fill="{B}"/>' for i in range(4)) + f'<ellipse cx="100" cy="111" rx="56" ry="7" fill="none" stroke="{B}" stroke-width="2"/>{poudre}<circle cx="100" cy="10" r="2" fill="{R}"/>')
    if k == "I5":  # la cle, dans le sucre
        grains = "".join(f'<rect x="{20 + (i * 53) % 158}" y="{86 + (i * 17) % 30}" width="3.4" height="3.4" fill="{G}" transform="rotate({i * 23} {20 + (i * 53) % 158} {86 + (i * 17) % 30})"/>' for i in range(46))
        return _i(f'<path d="M0 88Q40 74 84 82T164 78T200 88V120H0Z" fill="{B}"/>{grains}<g transform="rotate(-24 100 60)"><circle cx="56" cy="56" r="20" fill="none" stroke="{B}" stroke-width="9"/><path d="M74 51H160V61H74Z" fill="{B}"/><path d="M136 60H144V80H136ZM150 60H160V76H150Z" fill="{B}"/></g>'
                  f'<path d="M52 84Q44 60 26 48" fill="none" stroke="{R}" stroke-width="2"/><g transform="rotate(-18 24 34)"><path d="M8 18H44V48H8L0 33Z" fill="{B}"/><circle cx="8" cy="33" r="2.6" fill="{N}"/><text x="27" y="42" text-anchor="middle" font-family="Homemade Apple" font-size="19" fill="{R}">A.</text></g>')
    if k == "I6":  # les sacs de la boulangerie
        def sac(y, c, d):
            return f'<path d="M{34 + d} {y}L{154 + d} {y - 7}L{162 + d} {y + 7}L{42 + d} {y + 15}Z" fill="{c}" stroke="{N}" stroke-width="2"/>'
        return _i("".join(sac(98 - i * 9, (B, G)[i % 2], (i * 5) % 9) for i in range(5)) + f'<g transform="rotate(-7 106 34)"><path d="M54 4H158V58H54Z" fill="{B}"/><path d="M54 4l5 4l6 -4l6 4l6 -4l6 4l6 -4l6 4l6 -4l6 4l6 -4l6 4l6 -4l6 4l6 -4l6 4l6 -4l5 4V0H54Z" fill="{N}"/>'
                  f'<text x="106" y="28" text-anchor="middle" font-family="Limelight" font-size="18" fill="{R}">KESSLER</text><path d="M66 38H132M66 46H118" stroke="{N}" stroke-width="2" stroke-dasharray="9 3 14 4"/></g><path d="M162 22L184 62L180 66L157 27Z" fill="{R}"/><path d="M184 62L185 70L180 66Z" fill="{B}"/>')
    if k == "I7":  # le palier de fer, la rampe basse, le vide
        barreaux = "".join(f'<path d="M{24 + i * 14} 44V72" stroke="{B}" stroke-width="2.4"/>' for i in range(9))
        glace = "".join(f'<path d="M{20 + i * 12} 79l3 {8 + (i * 5) % 11}l3 -{8 + (i * 5) % 11}Z" fill="{B}"/>' for i in range(11))
        barres = "".join(f'<path d="M150 {28 + i * 13}H176" stroke="{B}" stroke-width="3"/>' for i in range(8))
        return _i(f'<path d="M16 72H146V79H16Z" fill="{B}"/><path d="M16 43H146" stroke="{B}" stroke-width="5"/>{barreaux}{glace}<path d="M149 16V120M177 16V120" stroke="{B}" stroke-width="4"/>{barres}<path d="M150 80H176" stroke="{R}" stroke-width="5"/><path d="M40 0H118V28H40Z" fill="{G}"/><path d="M46 0V22H112V0" fill="{N}"/><path d="M60 0q8 12 -2 22h12q7 -12 0 -22Z" fill="{B}"/>' + _flocons(26, 200, 120, G, 3))
    if k == "I8":  # la valise, le billet
        s = t("i_phila")
        return _i(f'<path d="M20 60H136V110H20Z" fill="{G}"/><path d="M20 60L34 14H150L136 60Z" fill="{B}"/><path d="M30 56L42 20H142L131 56Z" fill="{N}"/><path d="M62 46q16 -24 34 -8t24 -6l-6 22H56Z" fill="{R}"/><path d="M20 74H136" stroke="{N}" stroke-width="2"/><path d="M64 72H92V82H64Z" fill="{B}"/><path d="M38 68h10v12h-10ZM108 68h10v12h-10Z" fill="{B}"/>'
                  f'<g transform="rotate(9 156 78)"><path d="M112 62H198V96H112Z" fill="{B}" stroke="{N}" stroke-width="2"/><path d="M178 62V96" stroke="{N}" stroke-width="1.6" stroke-dasharray="3 3"/><text x="145" y="77" text-anchor="middle" font-family="Courier Prime" font-weight="700" font-size="{min(8.6, 100 / len(s)):.3g}" fill="{N}">{s}</text><path d="M120 85H166" stroke="{R}" stroke-width="3"/></g>')
    if k == "I9":  # un lit, deux oreillers
        return _i(f'<path d="M14 18H24V112H14ZM176 18H186V112H176Z" fill="{B}"/><path d="M24 34H176M24 46H176" stroke="{B}" stroke-width="3"/><path d="M24 62H176V100H24Z" fill="{B}"/><path d="M24 78H176V100H24Z" fill="{G}"/><path d="M100 62V100" stroke="{N}" stroke-width="2" stroke-dasharray="5 4"/>'
                  f'<path d="M34 50q26 -9 54 0q5 10 0 20q-28 7 -54 0q-5 -10 0 -20Z" fill="{B}" stroke="{N}" stroke-width="2.4"/><path d="M112 50q26 -9 54 0q5 10 0 20q-28 7 -54 0q-5 -10 0 -20Z" fill="{B}" stroke="{N}" stroke-width="2.4"/>'
                  f'<path d="M46 62h17q7 0 8 -8h-5q-1 4 -4 4h-16Z" fill="{N}"/><path d="M73 48q4 -5 0 -10q-4 -5 0 -10" fill="none" stroke="{G}" stroke-width="2"/><path d="M124 64q0 -9 15 -9t15 9Z" fill="{R}"/><path d="M131 60q2 -3 5 -3M140 60q2 -3 5 -3" stroke="{B}" stroke-width="1.6" fill="none"/>')
    if k == "I10":  # le costume propre, et l'orange
        return _i(f'<path d="M88 16q0 -9 9 -9t7 9l-8 7L46 42H146Z" fill="none" stroke="{B}" stroke-width="3"/><path d="M82 26L54 38L40 112H62L70 64V116H122V64L130 112H152L138 38L110 26L96 48Z" fill="{G}"/><path d="M82 26L90 58L96 48L102 58L110 26L96 40Z" fill="{N}"/><path d="M96 48V116" stroke="{N}" stroke-width="2"/><path d="M106 70h13v4h-13Z" fill="{B}"/>'
                  f'<path d="M174 26C198 34 196 60 176 58S156 78 172 86S196 96 186 110" fill="none" stroke="{R}" stroke-width="10" stroke-linecap="round"/><path d="M175 30C192 38 190 55 176 54S152 80 170 89S190 98 183 108" fill="none" stroke="{B}" stroke-width="2.4" stroke-linecap="round"/><circle cx="106" cy="86" r="2.4" fill="{N}"/><circle cx="106" cy="100" r="2.4" fill="{N}"/>')
    if k == "I11":  # les traits au crayon sur la porte
        traits = "".join(f'<path d="M{70 - 14} {y}h22" stroke="{N}" stroke-width="2.4"/>' for y in (100, 88, 78, 67, 58, 48, 40)) + "".join(f'<path d="M{122 - 8} {y}h22" stroke="{R}" stroke-width="2.4"/>' for y in (106, 95, 86, 76, 68, 60))
        return _i(f'<path d="M28 0H172V120H28Z" fill="{B}"/><path d="M36 0V120M164 0V120" stroke="{G}" stroke-width="3"/>{traits}<text x="67" y="24" text-anchor="middle" font-family="Homemade Apple" font-size="13" fill="{N}">Erik</text><text x="125" y="24" text-anchor="middle" font-family="Homemade Apple" font-size="13" fill="{R}">Nils</text><path d="M44 30H90M102 30H148" stroke="{N}" stroke-width="1.4"/>'
                  f'<path d="M180 84L192 12L199 14L188 86L183 94Z" fill="{R}"/><path d="M180 84L188 86L183 94Z" fill="{B}"/><circle cx="20" cy="66" r="6" fill="{G}"/>')
    if k == "I12":  # le bateau, et les deux amis
        def homme(x, c, casquette):
            return (f'<path d="M{x - 13} 112V84Q{x - 13} 70 {x} 70T{x + 13} 84V112Z" fill="{c}"/><circle cx="{x}" cy="60" r="9" fill="{B}"/>'
                    + (f'<path d="M{x - 10} 58Q{x} 42 {x + 10} 58Z" fill="{R}"/>' if casquette else f'<path d="M{x - 10} 54H{x + 12}L{x + 8} 47H{x - 8}Z" fill="{N}"/>'))
        return _i(f'<path d="M8 8H192V112H8Z" fill="{B}"/><path d="M14 14H186V106H14Z" fill="{G}"/><path d="M14 84H186V106H14Z" fill="{N}"/><path d="M96 80H182L174 98H106Z" fill="{N}"/><path d="M96 80H182" stroke="{B}" stroke-width="2"/><path d="M124 80V22M156 80V28" stroke="{N}" stroke-width="3"/><path d="M122 26Q104 48 104 72H122ZM154 32Q136 52 136 74H154ZM128 28V72H134Q136 48 128 28Z" fill="{B}"/>'
                  f'<path d="M14 98H98V106H14Z" fill="{G}"/>' + homme(40, N, False) + homme(68, N, True) + f'<path d="M30 80Q54 92 78 80" fill="none" stroke="{B}" stroke-width="3"/><text x="140" y="94" text-anchor="middle" font-family="Courier Prime" font-weight="700" font-size="9" fill="{B}">SOLVEIG</text>')
    raise KeyError(k)
