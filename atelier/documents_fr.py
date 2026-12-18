"""Les douze documents de l'affaire, en francais, pour l'ecran du jeu.

Meme structure que documents.py (l'anglais) : les memes pages, les memes blocs, dans le meme ordre.
documents_jeu.py decoupe les deux de la meme facon.
"""
import re
from random import Random

from decors import photo, plan
from documents import typo
from visages import cadre, visage


def fr(s):
    """Les espaces insecables du francais."""
    s = re.sub(r" ([:;!?»])", "\u00a0\\1", s).replace("« ", "«\u00a0")
    s = re.sub(r"(\d) h (\d\d)", "\\1\u00a0h\u00a0\\2", s)
    return re.sub(r"(\d) h\b", "\\1\u00a0h", s)


def page(corps, classe="", ref=""):
    r = f'<span class="refp">{ref}</span>' if ref else ""
    return f'<section class="page {classe}">{r}{typo(fr(corps))}</section>'


def lignes(n, pas=9.95, classe="trait"):
    """De vraies lignes : les degrades repetes s'impriment mal."""
    return f'<div class="{classe}" style="height:{pas}mm"></div>' * n


def machine(texte):
    """La Remington du bureau : le « e » saute au-dessus de la ligne."""
    return re.sub(r"(<[^>]+>)|e", lambda m: m[1] or "<i>e</i>", texte)


# --------------------------------------------------------------- D1
def d1():
    annonces = [
        "PERDU chat noir, quai 4. Répond au nom de Minuit. Enfin, quand il veut.",
        "CHERCHE pianiste pour mariage. Discret. Pas trop triste.",
        "LEÇONS de rumba, Mme Odette. Pieds gauches acceptés.",
        "VENDS parapluie, un seul trou. Parfait par temps sec.",
    ]
    return page(f'''
<div class="titre">Le Fanal</div>
<div class="date"><span>N° 11 482</span><span>Dimanche 18 novembre 1934, édition du matin</span><span>3 cents</span></div>
<h1>La dernière note d'Arthur Vance</h1>
<p class="sous">Le saxophoniste du Velours Noir étranglé dans sa loge,<br>dix minutes après l'ovation</p>
<div class="une-grille">
<div><p class="lettrine">Cent vingt personnes l'ont applaudi debout. Dix minutes plus tard, à 23 h 30, le barman l'a trouvé mort devant son miroir. Arthur Vance avait 38 ans.</p>
<p>Comme tous les soirs, il avait fini par « La Dernière Note », seul, rideau fermé, lumières éteintes, de 22 h 55 à 23 h 20. « On aurait entendu une mouche, raconte un habitué. Il n'y avait que l'orage, et lui. »</p>
<p>La police a fermé le club à 23 h 40 et retient le personnel. Le commissaire Hale n'a pas fait de commentaire.</p>
<p>Le patron, M. Moretti, a parlé d'« une perte immense », puis a demandé quand il pourrait rouvrir.</p></div>
<figure>{visage("arthur", "a", cadre("arthur", 700, 64 / 78, -60), fond="", gris=True)}<figcaption>Arthur Vance, cet été. (Photo Le Fanal)</figcaption></figure>
<div><h2>Il partait lundi</h2><p>Meridian Records l'attendait à New York ce lundi 19 novembre. Il devait y enregistrer « La Dernière Note », le morceau qui l'a rendu célèbre en trois ans.</p>
<p>« Un chef-d'œuvre, et un seul homme pour l'écrire », disait la maison de disques en octobre.</p>
<p>Au Velours Noir, la nouvelle de son départ avait été annoncée jeudi par une note de service.</p>
<p>Qui jouera ce soir ? Personne. Le piano est sous scellés, lui aussi.</p></div></div>
<div class="bas">
<div><h2>La foudre tombe sur la centrale</h2><p>La pluie s'est mise à tomber sur le port à 23 heures précises. « Comme un robinet qu'on ouvre », dit le gardien du quai 9. Avant cela, le pavé était sec depuis mardi.</p>
<p>À 23 h 05, la foudre a touché la centrale électrique. Dans tout le quartier, le courant a faibli pendant trois secondes. Il n'y a pas eu de coupure. « Les ampoules sont devenues orange, et puis c'est revenu », raconte une riveraine.</p>
<p>La pluie n'a cessé que vers deux heures du matin.</p></div>
<div><div class="pub"><b>ÉCHOTONE</b><p>GRAVEZ VOTRE VOIX !</p><p>La nouveauté de l'année : le disque qu'on enregistre soi-même. Quatre minutes par face. Nous nous déplaçons.</p><p><i>12, rue des Forges</i></p></div>
<h2>Le temps</h2><p>Dimanche, pluie. Lundi, pluie. Mardi, on verra, mais pluie.</p></div>
<div><h2>Petites annonces</h2>{"".join(f'<p class="annonce">{a}</p>' for a in annonces)}</div></div>''', "journal", "D1")


# --------------------------------------------------------------- D2
def d2():
    champs = [
        ("Nom", "VANCE, Arthur, 38 ans, musicien"),
        ("Lieu", "Le Velours Noir, loge de l'artiste"),
        ("Examiné à", "23 h 55, samedi 17 novembre 1934"),
        ("Heure de la mort", "<b>Entre 22 h 40 et 23 h 00.</b> Pas plus tard."),
        ("Cause", "Strangulation, par-derrière."),
        ("Arme", "Un fil de métal, lisse, d'environ 1 mm. Non retrouvé."),
        ("Position", "Assis, face au miroir."),
        ("Lutte", "Aucune trace. Ongles propres, vêtements en ordre."),
    ]
    return page(f'''<h1>INSTITUT MÉDICO-LÉGAL DU PORT</h1><p style="text-align:center;margin:1mm 0 9mm">Rapport préliminaire n° 34-1117</p>
<dl class="champs">{"".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in champs)}</dl>
<h3 style="font:700 12pt 'Old Standard TT';margin-top:9mm">Observations</h3>
<p>La courroie du saxophone ne correspond pas : elle est en cuir, et large de deux doigts. La marque au cou est fine et régulière.</p>
<p style="margin-top:4mm">La victime a été surprise, ou n'avait pas de raison de se méfier.</p>
<p style="margin-top:4mm">On me demande si l'heure est sûre, parce que toute la salle a entendu M. Vance jouer jusqu'à 23 h 20. Le corps ne va pas au spectacle. L'heure est sûre.</p>
<p style="margin-top:15mm;font:italic 12pt 'Old Standard TT'">Docteur A. Lorme</p><p style="font:21pt/1 'Homemade Apple';margin-top:4mm">A. Lorme</p>
<div class="cachet" style="right:24mm;bottom:40mm">INSTITUT<br>MÉDICO-LÉGAL<br>18 NOV. 1934</div>''', "officiel", "D2")


# ---------------------------------------------------------- D3 + D10
CAISSE = [
    ("22:31", "2 whiskys", "table 4", 1.00), ("22:34", "1 champagne", "table 6", 4.50), ("22:38", "3 bières", "table 11", .75),
    ("22:44", "2 whiskys", "table 19", 1.00), ("22:48", "1 sidecar", "table 2", .60), ("22:53", "1 gin fizz", "MLLE BELL", None),
    ("22:55", "", "", None), ("23:02", "1 gin fizz", "MLLE BELL", None), ("23:06", "2 bougies", "table 6", .10), ("23:08", "1 café", "photographe", .10),
    ("23:12", "1 whisky", "bar", .50), ("23:15", "1 café", "MLLE BELL", None), ("23:21", "6 whiskys", "table 6", 3.00), ("23:24", "1 champagne", "table 14", 4.50),
    ("23:26", "4 bières", "table 11", 1.00), ("23:29", "1 bourbon", "M. VANCE", None),
]


def d3_d10():
    lignes = "".join(
        '<div class="centre">--- 22:55 SOLO, ON SERT AU BAR ---</div>' if not quoi else
        f'<div class="l"><span>{h}</span><span>{quoi}, {qui}</span><span>{"maison" if prix is None else f"{prix:.2f}"}</span></div>'
        for h, quoi, qui, prix in CAISSE)
    total = sum(p or 0 for *_, p in CAISSE)
    return page(f'''<div style="display:flex;gap:13mm;align-items:flex-start"><div class="decoupe teinte caisse">
<div class="centre" style="font:15pt 'Limelight'">Le Velours Noir</div><div class="centre">BAR, CAISSE N° 1<br>SAM. 17 NOV. 1934<br>À PARTIR DE L'ENTRACTE</div><div class="centre">------------------------------</div>
{lignes}<div class="centre">------------------------------</div><div class="l"><span>TOTAL</span><span></span><span>{total:.2f}</span></div>
<p class="centre" style="margin-top:3mm;font:10.5pt/1.3 'Homemade Apple'">Les verres du personnel<br>sont pour la maison.<br>Sam</p></div>
<div style="flex:1"><p class="gris mono consigne" style="font-size:8.6pt;margin-bottom:2mm">D10, à découper. Ne la donner qu'avec la carte X2.</p>
<div class="decoupe recu">Reçu de V. Moretti<br>deux cents dollars.<br><span style="font-size:18pt">Ruelle du Velours Noir,<br>samedi 17 nov., 23 h 10.</span><br>Reste dû : huit cents.<br><span style="display:block;margin-top:5mm;font-size:34pt;text-align:right">Lou</span>
<svg viewBox="0 0 70 100" style="position:absolute;inset:0;width:100%;height:100%" preserveAspectRatio="none"><g fill="#5a6f8c" opacity=".2"><ellipse cx="54" cy="20" rx="6" ry="5"/><ellipse cx="14" cy="64" rx="4" ry="6"/><ellipse cx="46" cy="76" rx="9" ry="5"/><circle cx="26" cy="34" r="2.4"/><circle cx="60" cy="50" r="1.8"/></g></svg></div></div></div>''', ref="D3")


# --------------------------------------------------------------- D4
def d4():
    return page(f'''<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4mm"><h1 style="font-size:25pt">Le Velours Noir, plan</h1><span class="mono" style="font-size:9.4pt">relevé par l'agent Perrin, 18 nov. 1934</span></div>
<div style="width:178mm;margin:0 auto">{plan("fr").replace('class="plan"', 'class="plan" style="width:100%"')}</div>''', ref="D4")


# --------------------------------------------------------------- D5
def d5():
    return page(f'''<div class="decoupe" style="padding:6mm 6mm 5mm">{photo().replace('class="photo"', 'class="photo" style="width:100%"', 1)}
<p class="mono" style="margin-top:4mm;font-size:10.4pt">LE FANAL, photo R. Mabille. Samedi 17 novembre, 23 h 10.</p><p class="mono" style="margin-top:1mm;font-size:10.4pt">« Pendant le solo, le bar est la seule lumière de la salle. »</p></div>
<p class="gris" style="margin-top:8mm">Une photo de presse, à découper.</p>''', ref="D5")


# --------------------------------------------------------------- D6
def d6():
    return page('''<h1>Meridian Records</h1><p style="text-align:center;letter-spacing:.08em">NEW YORK</p>
<p style="margin:8mm 0 5mm;text-align:center;font:700 16pt 'Old Standard TT'">CONTRAT D'ENREGISTREMENT</p>
<p style="text-align:right">Copie pour Le Velours Noir, 30 octobre 1934</p>
<p style="margin-top:5mm">Entre Meridian Records, d'une part, et M. <b>Arthur Vance</b>, saxophoniste, d'autre part, il est convenu ce qui suit.</p>
<h3>Article 1. L'œuvre</h3><p>L'artiste enregistrera « La Dernière Note », pour saxophone seul.</p>
<h3>Article 2. L'auteur</h3><p>L'artiste déclare être <b>le seul auteur</b> de l'œuvre. Aucun autre nom ne figurera sur le disque, sur l'affiche ou sur les papiers.</p>
<h3>Article 3. L'argent</h3><p>L'artiste reçoit 5 000 dollars à la signature, puis 0,02 dollar par disque vendu. Aucun autre musicien ne peut y prétendre.</p>
<h3>Article 4. La signature</h3><p>Le contrat sera signé à New York, le lundi 19 novembre 1934, à midi.</p>
<h3>Article 5. Le club</h3><p>À partir de cette date, l'artiste ne joue plus au Velours Noir.</p>
<div class="deux" style="margin-top:20mm"><div><p>Pour Meridian Records</p><p style="font:33pt/1.1 'Mrs Saint Delafield';margin-top:4mm">H. Sterling</p></div><div><p>L'artiste</p><div class="ligne" style="height:17mm"></div></div></div>''', "contrat", "D6")


# ----------------------------------------------------------- D7 + D9
def d7_d9():
    note = machine('''<p style="text-align:center;margin-bottom:6mm">LE VELOURS NOIR<br>Note de service, jeudi 15 novembre</p>
<p>À tout le personnel.</p><p>Monsieur Vance nous quitte. Il signe lundi à New York pour « La Dernière Note », dont il est le seul auteur.</p>
<p>Pot de départ dimanche à six heures. Le personnel est prié de sourire.</p>''')
    lettre = machine('''<p>Mademoiselle Belinski,</p><p>Je sais ce que valent vos papiers.</p><p>Deux cents dollars, samedi avant dix heures du soir, dans le pot du palmier, à l'entrée. Sinon je parle à qui de droit.</p>
<p>Ne cherchez pas qui je suis. Vous ne m'avez jamais vu, et je n'entre jamais au Velours Noir.</p>''')
    return page(f'''<div style="height:133mm;padding:11mm 16mm;border-bottom:.25mm dashed #9b968c;position:relative" class="machine"><span class="refp">D7</span>{note}<p style="margin-top:2mm;text-align:right;font:44pt/1 'Mrs Saint Delafield'">V. Moretti</p></div>
<div style="height:164mm;padding:17mm 16mm;position:relative" class="machine"><span class="refp">D9, avec la carte X3</span>{lettre}
<div class="pli" style="top:51.4mm"></div><div class="pli" style="top:108mm"></div>
<svg viewBox="0 0 60 60" style="position:absolute;right:26mm;bottom:20mm;width:36mm;opacity:.5"><circle cx="30" cy="30" r="25" fill="none" stroke="#8a6a45" stroke-width="2.4" stroke-dasharray="118 8 24 7"/><circle cx="31" cy="30" r="23" fill="none" stroke="#8a6a45" stroke-width=".6"/></svg></div>''', "sans-marge")


# ---------------------------------------------------------- D8 + D12
def d8_d12():
    m = lambda p, s, t: f'<span class="main-{p}" style="font-size:{t}pt">{s}</span>'
    lignes = [
        ("1", "Entrée", "Sam", m("sam", "Sam", 14)), ("2", "Bar et cave", "Sam", m("sam", "Sam", 14)), ("3", "Bureau", "V. Moretti, seul", m("victor", "V. Moretti", 25)),
        ("4", "Régie", "Miles K.", m("miles", "M. K.", 21)), ("5", "Réserve", "Sam", m("sam", "Sam", 14)), ("Passe", "Toutes les portes, sauf le bureau", "V. Moretti", m("victor", "V. Moretti", 25)),
    ]
    facture = f'''<div style="display:flex;justify-content:space-between;align-items:flex-start"><div><b style="font:25pt/1 'Limelight'">Échotone</b><p style="margin-top:1mm">Gravure sur disques, 12, rue des Forges</p></div><div style="text-align:right"><p>Facture n° 218</p><p style="margin:0">Samedi 3 novembre 1934</p></div></div>
<table style="margin-top:6mm"><tr><td>Déplacement et prise de son au Velours Noir, vendredi 2 nov. (répétition de M. Vance)</td><td>6,00</td></tr><tr><td>3 disques gravés, 6 faces de 4 minutes</td><td>9,00</td></tr><tr><td><b>Total, payé comptant</b></td><td><b>15,00 $</b></td></tr></table>
<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:7mm"><p style="max-width:84mm"><i>Un disque gravé s'use vite : au-delà de vingt passages, le son se voile.</i></p><p>Reçu par : {m("miles", "M.", 27)}</p></div>'''
    return page(f'''<div style="height:133mm;padding:12mm 16mm;border-bottom:.25mm dashed #9b968c;position:relative"><span class="refp">D8</span><h2 style="font-size:20pt">Registre des clés</h2>
<table class="registre"><tr><th style="width:17mm">Clé</th><th>Porte</th><th>Remise à</th><th style="width:52mm">Signature</th></tr>{"".join(f"<tr>{''.join(f'<td>{c}</td>' for c in l)}</tr>" for l in lignes)}</table>
<p style="margin-top:4mm"><i>Les loges n'ont pas de serrure. Une clé perdue, une semaine de salaire.</i></p></div>
<div style="height:164mm;padding:18mm 16mm;position:relative" class="facture"><span class="refp">D12, dans la régie</span><div class="teinte" style="padding:8mm 9mm;border:.3mm solid var(--n)">{facture}</div></div>''', "sans-marge")


# -------------------------------------------------------------- D11
def d11():
    """Une partition ecrite a la main : six portees, une par face de disque."""
    r, portees = Random(31), ""
    for k in range(6):
        y0 = 62 + k * 35
        portees += "".join(f'<path d="M16 {y0 + i * 2.1}H194" stroke="#0c0b0a" stroke-width=".22"/>' for i in range(5)) + f'<path d="M194 {y0}v8.4" stroke="#0c0b0a" stroke-width=".4"/>'
        portees += f'<path d="M22.6 {y0 + 11.4}C20 {y0 + 12.6} 20.4 {y0 + 9.4} 22.2 {y0 + 9.6}M22.6 {y0 + 11.4}C24.6 {y0 + 4} 21 {y0 - 1.6} 23.4 {y0 - 3.4}C25.4 {y0 - 1} 22.6 {y0 + 1} 20.4 {y0 + 4}C18 {y0 + 7.4} 23 {y0 + 9.6} 25.4 {y0 + 6.8}C26 {y0 + 4.4} 22.4 {y0 + 4} 22.2 {y0 + 6.2}" fill="none" stroke="#0c0b0a" stroke-width=".5" stroke-linecap="round"/>'
        portees += "".join(f'<path d="M{28 + (i % 2) * 2.4 + i * .9:.1f} {y0 + (0.2, 3.2, 1.2)[i]}v4.2c2.2 -1.2 1.8 -2.8 0 -1.6" fill="none" stroke="#0c0b0a" stroke-width=".36"/>' for i in range(3))
        x, h = 37.0, r.randint(1, 6)
        while x < 186:
            n = min(r.choice((1, 2, 2, 3, 4)), int((190 - x) // 7) or 1)
            if k == 5 and x > 160:
                y = y0 + 4.2
                portees += f'<ellipse cx="176" cy="{y}" rx="1.9" ry="1.2" fill="none" stroke="#0c0b0a" stroke-width=".6"/><path d="M172.6 {y0 - 3}a3.4 3.4 0 0 1 6.8 0" fill="none" stroke="#0c0b0a" stroke-width=".45"/><circle cx="176" cy="{y0 - 3.6}" r=".5"/><path d="M190.6 {y0}v8.4M192.4 {y0}v8.4" stroke="#0c0b0a" stroke-width=".5"/>'
                break
            pts = []
            for _ in range(n):
                h = max(-1, min(9, h + r.choice((-2, -1, -1, 1, 1, 2))))
                pts.append((x, y0 + 8.4 - h * 1.05))
                x += r.uniform(5, 7.4)
            haut = min(p[1] for p in pts) - 6.4
            for px, py in pts:
                portees += f'<ellipse cx="{px:.1f}" cy="{py:.1f}" rx="1.35" ry=".95" transform="rotate(-20 {px:.1f} {py:.1f})"/><path d="M{px + 1.2:.1f} {py:.1f}V{haut + (px - pts[0][0]) * -.03:.1f}" stroke="#0c0b0a" stroke-width=".3"/>'
                if py > y0 + 9:
                    portees += f'<path d="M{px - 2.2:.1f} {y0 + 10.5}h4.6" stroke="#0c0b0a" stroke-width=".22"/>'
            if n > 1:
                portees += f'<path d="M{pts[0][0] + 1.2:.1f} {haut:.1f}L{pts[-1][0] + 1.2:.1f} {haut - (pts[-1][0] - pts[0][0]) * .03:.1f}" stroke="#0c0b0a" stroke-width="1"/>'
            if r.random() < .34:
                portees += f'<path d="M{pts[0][0]:.1f} {y0 + 12.4}Q{(pts[0][0] + pts[-1][0]) / 2 + 2:.1f} {y0 + 15} {pts[-1][0] + 2:.1f} {y0 + 12.2}" fill="none" stroke="#0c0b0a" stroke-width=".3"/>'
            x += r.uniform(1, 3.4)
            if r.random() < .3 and x < 180:
                portees += f'<path d="M{x - 1:.1f} {y0}v8.4" stroke="#0c0b0a" stroke-width=".26"/>'
                x += 3
        portees += f'<circle cx="11" cy="{y0 + 4}" r="4" fill="none" stroke="#b3121d" stroke-width=".5"/><text x="11" y="{y0 + 6.2}" text-anchor="middle" font-family="La Belle Aurore" font-size="6.4" fill="#b3121d">{k + 1}</text>'
    t = lambda x, y, s, c, coul="#0c0b0a", a="start", rot=0: f'<text x="{x}" y="{y}" font-family="La Belle Aurore" font-size="{c}" fill="{coul}" text-anchor="{a}" transform="rotate({rot} {x} {y})">{s}</text>'
    return page(f'''<svg viewBox="0 0 210 297" style="position:absolute;inset:0;width:210mm;height:297mm">
{t(105, 27, "La Dernière Note", 15, a="middle")}{t(105, 37, "pour saxophone seul", 7, a="middle")}{t(194, 49, "M. K., 3 mars 1931", 8.4, a="end")}{t(20, 49, "lent, comme si on allait s'arrêter", 6.4)}
{portees}{t(160, 89, "respirer", 6.4, "#b3121d", rot=-6)}{t(120, 157, "plus doux", 6.4, "#b3121d", rot=-4)}
{t(105, 276, "À Arthur, qui saura la jouer.", 9.4, a="middle")}
<path d="M0 148.5H210" stroke="#000" stroke-opacity=".14" stroke-width=".3"/></svg>''', ref="D11, dans la régie")


def tous():
    """Neuf feuilles. D3 et D10, D7 et D9, D8 et D12 partagent la leur."""
    return [d1(), d2(), d3_d10(), d4(), d5(), d6(), d7_d9(), d8_d12(), d11()]
