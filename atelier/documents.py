"""The twelve documents of the case, as they are laid on the table. In English, like the game."""
import re
from random import Random

from decors import photo, plan
from visages import cadre, visage


def typo(s):
    """Curly apostrophes, in the text only: the attributes stay as they are."""
    return re.sub(r">([^<]+)<", lambda m: ">" + m[1].replace("'", "\u2019") + "<", s)


def page(corps, classe="", ref=""):
    r = f'<span class="refp">{ref}</span>' if ref else ""
    return f'<section class="page {classe}">{r}{typo(corps)}</section>'


def lignes(n, pas=9.95, classe="trait"):
    """De vraies lignes : les degrades repetes s'impriment mal."""
    return f'<div class="{classe}" style="height:{pas}mm"></div>' * n


def machine(texte):
    """The office Remington: every "e" jumps above the line."""
    return re.sub(r"(<[^>]+>)|e", lambda m: m[1] or "<i>e</i>", texte)


def heure(hhmm):
    """22:31 devient 10:31 : les heures du jeu sont sur douze."""
    h, m = map(int, hhmm.split(":"))
    return f"{(h - 1) % 12 + 1}:{m:02d}"


# --------------------------------------------------------------- D1
def d1():
    annonces = [
        "LOST black cat, Pier 4. Answers to Midnight. When he feels like it.",
        "WANTED pianist for a wedding. Discreet. Not too sad.",
        "RUMBA lessons, Madame Odette. Two left feet welcome.",
        "FOR SALE umbrella, only one hole. Perfect in dry weather.",
    ]
    arthur = visage("arthur", "a", cadre("arthur", 700, 64 / 78, -60), fond="", gris=True)
    return page(f'''
<div class="titre">The Beacon</div>
<div class="date"><span>No. 11,482</span><span>Sunday, November 18, 1934, Morning Edition</span><span>3 cents</span></div>
<h1>Arthur Vance's Last Note</h1>
<p class="sous">Black Velvet saxophonist strangled in his dressing room,<br>ten minutes after the ovation</p>
<div class="une-grille">
<div><p class="lettrine">A hundred and twenty people gave him a standing ovation. Ten minutes later, at 11:30, the bartender found him dead in front of his mirror. Arthur Vance was 38.</p>
<p>As he did every night, he had closed with “The Last Note”: alone, curtain down, lights out, from 10:55 to 11:20. “You could have heard a fly,” says a regular. “There was only the storm, and him.”</p>
<p>Police closed the club at 11:40 and are holding the staff. Captain Hale had no comment.</p>
<p>The owner, Mr. Moretti, spoke of “an immense loss”, then asked when he could reopen.</p></div>
<figure>{arthur}<figcaption>Arthur Vance, last summer. (Photo: The Beacon)</figcaption></figure>
<div><h2>He Was Leaving Monday</h2><p>Meridian Records expected him in New York this Monday, November 19. He was to record “The Last Note” there, the tune that made him famous in three years.</p>
<p>“A masterpiece, and only one man could have written it,” the record company said in October.</p>
<p>At the Black Velvet, his departure was announced Thursday in a memo to the staff.</p>
<p>Who plays tonight? Nobody. The piano is under seal, too.</p></div></div>
<div class="bas">
<div><h2>Lightning Strikes the Power Plant</h2><p>The rain began to fall on the harbor at 11 o'clock sharp. “Like somebody turned on a faucet,” says the watchman on Pier 9. Before that, the streets had been dry since Tuesday.</p>
<p>At 11:05, lightning struck the power plant. All over the neighborhood, the current sagged for three seconds. There was no blackout. “The bulbs went orange, and then it came back,” says a neighbor.</p>
<p>The rain did not let up until about two in the morning.</p></div>
<div><div class="pub"><b>ECHOTONE</b><p>CUT YOUR OWN VOICE!</p><p>The novelty of the year: the record you make yourself. Four minutes a side. We come to you.</p><p><i>12 Forge Street</i></p></div>
<h2>The Weather</h2><p>Sunday, rain. Monday, rain. Tuesday, we'll see, but rain.</p></div>
<div><h2>Classifieds</h2>{"".join(f'<p class="annonce">{a}</p>' for a in annonces)}</div></div>''', "journal", "D1")


# --------------------------------------------------------------- D2
def d2():
    champs = [
        ("Name", "VANCE, Arthur, 38, musician"),
        ("Place", "The Black Velvet, artist's dressing room"),
        ("Examined at", "11:55 PM, Saturday, November 17, 1934"),
        ("Time of death", "<b>Between 10:40 and 11:00 PM.</b> No later."),
        ("Cause", "Strangulation, from behind."),
        ("Weapon", "A metal wire, smooth, about 1 mm thick. Not found."),
        ("Position", "Seated, facing the mirror."),
        ("Struggle", "None. Fingernails clean, clothes in order."),
    ]
    return page(f'''<h1>HARBOR DISTRICT MEDICAL EXAMINER</h1><p style="text-align:center;margin:1mm 0 9mm">Preliminary report No. 34-1117</p>
<dl class="champs">{"".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in champs)}</dl>
<h3 style="font:700 12pt 'Old Standard TT';margin-top:9mm">Observations</h3>
<p>The saxophone strap does not match: it is leather, two fingers wide. The mark on the neck is thin and even.</p>
<p style="margin-top:4mm">The victim was taken by surprise, or had no reason to be on his guard.</p>
<p style="margin-top:4mm">I am asked whether the time is certain, since the whole room heard Mr. Vance play until 11:20. A corpse does not go to the show. The time is certain.</p>
<p style="margin-top:15mm;font:italic 12pt 'Old Standard TT'">Dr. A. Lorme</p><p style="font:21pt/1 'Homemade Apple';margin-top:4mm">A. Lorme</p>
<div class="cachet" style="right:24mm;bottom:40mm">MEDICAL<br>EXAMINER<br>NOV 18, 1934</div>''', "officiel", "D2")


# ---------------------------------------------------------- D3 + D10
CAISSE = [
    ("22:31", "2 whiskeys", "table 4", 1.00), ("22:34", "1 champagne", "table 6", 4.50), ("22:38", "3 beers", "table 11", .75),
    ("22:44", "2 whiskeys", "table 19", 1.00), ("22:48", "1 sidecar", "table 2", .60), ("22:53", "1 gin fizz", "MISS BELL", None),
    ("22:55", "", "", None), ("23:02", "1 gin fizz", "MISS BELL", None), ("23:06", "2 candles", "table 6", .10), ("23:08", "1 coffee", "photographer", .10),
    ("23:12", "1 whiskey", "bar", .50), ("23:15", "1 coffee", "MISS BELL", None), ("23:21", "6 whiskeys", "table 6", 3.00), ("23:24", "1 champagne", "table 14", 4.50),
    ("23:26", "4 beers", "table 11", 1.00), ("23:29", "1 bourbon", "MR. VANCE", None),
]


def d3_d10():
    lignes = "".join(
        f'<div class="centre">--- {heure(h)} SOLO, BAR SERVICE ---</div>' if not quoi else
        f'<div class="l"><span>{heure(h)}</span><span>{quoi}, {qui}</span><span>{"house" if prix is None else f"{prix:.2f}"}</span></div>'
        for h, quoi, qui, prix in CAISSE)
    total = sum(p or 0 for *_, p in CAISSE)
    return page(f'''<div style="display:flex;gap:13mm;align-items:flex-start"><div class="decoupe teinte caisse">
<div class="centre" style="font:15pt 'Limelight'">The Black Velvet</div><div class="centre">BAR, REGISTER No. 1<br>SAT. NOV. 17, 1934<br>FROM INTERMISSION ON</div><div class="centre">------------------------------</div>
{lignes}<div class="centre">------------------------------</div><div class="l"><span>TOTAL</span><span></span><span>{total:.2f}</span></div>
<p class="centre" style="margin-top:3mm;font:10.5pt/1.3 'Homemade Apple'">Staff drinks are<br>on the house.<br>Sam</p></div>
<div style="flex:1"><p class="gris mono consigne" style="font-size:8.6pt;margin-bottom:2mm">D10, cut out. Only hand it over with card X2.</p>
<div class="decoupe recu">Received from V. Moretti<br>two hundred dollars.<br><span style="font-size:18pt">Black Velvet alley,<br>Sat. Nov. 17, 11:10 PM.</span><br>Still owed: eight hundred.<br><span style="display:block;margin-top:5mm;font-size:34pt;text-align:right">Lou</span>
<svg viewBox="0 0 70 100" style="position:absolute;inset:0;width:100%;height:100%" preserveAspectRatio="none"><g fill="#5a6f8c" opacity=".2"><ellipse cx="54" cy="20" rx="6" ry="5"/><ellipse cx="14" cy="64" rx="4" ry="6"/><ellipse cx="46" cy="76" rx="9" ry="5"/><circle cx="26" cy="34" r="2.4"/><circle cx="60" cy="50" r="1.8"/></g></svg></div></div></div>''', ref="D3")


# --------------------------------------------------------------- D4
def d4():
    return page(f'''<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4mm"><h1 style="font-size:25pt">The Black Velvet, floor plan</h1><span class="mono" style="font-size:9.4pt">drawn by Officer Perrin, Nov. 18, 1934</span></div>
<div style="width:178mm;margin:0 auto">{plan().replace('class="plan"', 'class="plan" style="width:100%"')}</div>''', ref="D4")


# --------------------------------------------------------------- D5
def d5():
    return page(f'''<div class="decoupe" style="padding:6mm 6mm 5mm">{photo().replace('class="photo"', 'class="photo" style="width:100%"', 1)}
<p class="mono" style="margin-top:4mm;font-size:10.4pt">THE BEACON, photo R. Mabille. Saturday, November 17, 11:10 PM.</p><p class="mono" style="margin-top:1mm;font-size:10.4pt">“During the solo, the bar is the only light in the room.”</p></div>
<p class="gris" style="margin-top:8mm">A press photo, to cut out.</p>''', ref="D5")


# --------------------------------------------------------------- D6
def d6():
    return page('''<h1>Meridian Records</h1><p style="text-align:center;letter-spacing:.08em">NEW YORK</p>
<p style="margin:8mm 0 5mm;text-align:center;font:700 16pt 'Old Standard TT'">RECORDING CONTRACT</p>
<p style="text-align:right">Copy for The Black Velvet, October 30, 1934</p>
<p style="margin-top:5mm">Between Meridian Records, of the one part, and Mr. <b>Arthur Vance</b>, saxophonist, of the other part, it is agreed as follows.</p>
<h3>Article 1. The Work</h3><p>The Artist shall record “The Last Note”, for solo saxophone.</p>
<h3>Article 2. The Author</h3><p>The Artist declares that he is <b>the sole author</b> of the Work. No other name shall appear on the record, on the poster or on any paper.</p>
<h3>Article 3. The Money</h3><p>The Artist receives $5,000 on signing, then 2 cents for every record sold. No other musician may claim any part of it.</p>
<h3>Article 4. The Signing</h3><p>This contract shall be signed in New York on Monday, November 19, 1934, at noon.</p>
<h3>Article 5. The Club</h3><p>From that date on, the Artist no longer plays at The Black Velvet.</p>
<div class="deux" style="margin-top:20mm"><div><p>For Meridian Records</p><p style="font:33pt/1.1 'Mrs Saint Delafield';margin-top:4mm">H. Sterling</p></div><div><p>The Artist</p><div class="ligne" style="height:17mm"></div></div></div>''', "contrat", "D6")


# ----------------------------------------------------------- D7 + D9
def d7_d9():
    note = machine('''<p style="text-align:center;margin-bottom:6mm">THE BLACK VELVET<br>Staff memo, Thursday, November 15</p>
<p>To all staff.</p><p>Mr. Vance is leaving us. On Monday he signs in New York for “The Last Note”, of which he is the sole author.</p>
<p>Farewell drinks Sunday at six. Staff are requested to smile.</p>''')
    lettre = machine('''<p>Miss Belinski,</p><p>I know what your papers are worth.</p><p>Two hundred dollars, Saturday before ten at night, in the palm tree pot by the entrance. Or I talk to the right people.</p>
<p>Don't try to find out who I am. You have never seen me, and I never set foot in the Black Velvet.</p>''')
    return page(f'''<div style="height:133mm;padding:11mm 16mm;border-bottom:.25mm dashed #9b968c;position:relative" class="machine"><span class="refp">D7</span>{note}<p style="margin-top:2mm;text-align:right;font:44pt/1 'Mrs Saint Delafield'">V. Moretti</p></div>
<div style="height:164mm;padding:17mm 16mm;position:relative" class="machine"><span class="refp">D9, with card X3</span>{lettre}
<div class="pli" style="top:51.4mm"></div><div class="pli" style="top:108mm"></div>
<svg viewBox="0 0 60 60" style="position:absolute;right:26mm;bottom:20mm;width:36mm;opacity:.5"><circle cx="30" cy="30" r="25" fill="none" stroke="#8a6a45" stroke-width="2.4" stroke-dasharray="118 8 24 7"/><circle cx="31" cy="30" r="23" fill="none" stroke="#8a6a45" stroke-width=".6"/></svg></div>''', "sans-marge")


# ---------------------------------------------------------- D8 + D12
def d8_d12():
    m = lambda p, s, t: f'<span class="main-{p}" style="font-size:{t}pt">{s}</span>'
    lignes = [
        ("1", "Entrance", "Sam", m("sam", "Sam", 14)), ("2", "Bar and cellar", "Sam", m("sam", "Sam", 14)), ("3", "Office", "V. Moretti, only", m("victor", "V. Moretti", 25)),
        ("4", "Control booth", "Miles K.", m("miles", "M. K.", 21)), ("5", "Storeroom", "Sam", m("sam", "Sam", 14)), ("Master", "Every door but the office", "V. Moretti", m("victor", "V. Moretti", 25)),
    ]
    facture = f'''<div style="display:flex;justify-content:space-between;align-items:flex-start"><div><b style="font:25pt/1 'Limelight'">Echotone</b><p style="margin-top:1mm">Record cutting, 12 Forge Street</p></div><div style="text-align:right"><p>Invoice No. 218</p><p style="margin:0">Saturday, November 3, 1934</p></div></div>
<table style="margin-top:6mm"><tr><td>Travel and recording at The Black Velvet, Friday, Nov. 2 (Mr. Vance's rehearsal)</td><td>$6.00</td></tr><tr><td>3 records cut, 6 sides of 4 minutes</td><td>$9.00</td></tr><tr><td><b>Total, paid in cash</b></td><td><b>$15.00</b></td></tr></table>
<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:7mm"><p style="max-width:84mm"><i>A home-cut record wears out fast: after twenty plays, the sound goes cloudy.</i></p><p>Received by: {m("miles", "M.", 27)}</p></div>'''
    return page(f'''<div style="height:133mm;padding:12mm 16mm;border-bottom:.25mm dashed #9b968c;position:relative"><span class="refp">D8</span><h2 style="font-size:20pt">Key Ledger</h2>
<table class="registre"><tr><th style="width:17mm">Key</th><th>Door</th><th>Issued to</th><th style="width:52mm">Signature</th></tr>{"".join(f"<tr>{''.join(f'<td>{c}</td>' for c in l)}</tr>" for l in lignes)}</table>
<p style="margin-top:4mm"><i>The dressing rooms have no locks. Lose a key, lose a week's pay.</i></p></div>
<div style="height:164mm;padding:18mm 16mm;position:relative" class="facture"><span class="refp">D12, in the control booth</span><div class="teinte" style="padding:8mm 9mm;border:.3mm solid var(--n)">{facture}</div></div>''', "sans-marge")


# -------------------------------------------------------------- D11
def d11():
    """Handwritten sheet music: six staves, one per side of a record."""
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
{t(105, 27, "The Last Note", 15, a="middle")}{t(105, 37, "for solo saxophone", 7, a="middle")}{t(194, 49, "M. K., March 3, 1931", 8.4, a="end")}{t(20, 49, "slowly, as if about to stop", 6.4)}
{portees}{t(160, 89, "breathe", 6.4, "#b3121d", rot=-6)}{t(120, 157, "softer", 6.4, "#b3121d", rot=-4)}
{t(105, 276, "For Arthur, who will know how to play it.", 9.4, a="middle")}
<path d="M0 148.5H210" stroke="#000" stroke-opacity=".14" stroke-width=".3"/></svg>''', ref="D11, in the control booth")


def tous():
    """Nine sheets. D3 and D10, D7 and D9, D8 and D12 share theirs."""
    return [d1(), d2(), d3_d10(), d4(), d5(), d6(), d7_d9(), d8_d12(), d11()]
