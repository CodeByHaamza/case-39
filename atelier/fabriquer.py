"""Fabrique le kit a imprimer et la fiche de l'affaire, depuis affaire/the-last-note.json.

    python atelier/fabriquer.py            les six PDF et docs/2-affaire-1.md
    python atelier/fabriquer.py cards      seulement les PDF dont le nom contient "cards"
    python atelier/verifier.py             l'affaire se resout, et d'une seule facon

Le kit est en anglais, comme le jeu. Les commentaires restent en francais.
Il faut Python 3.12, et une fois : pip install playwright && playwright install chromium
"""
import json
import sys
from pathlib import Path

from decors import LIEUX, dos, indice
from documents import lignes, page, tous
from planche import planche
from visages import cadre, visage

ICI = Path(__file__).parent
RACINE = ICI.parent
A = json.loads((RACINE / "affaire" / "the-last-note.json").read_text(encoding="utf-8"))
PERSOS = {p["id"]: p for p in A["personnages"]}
LIEU = {x["id"]: x for x in A["lieux"]}
NOM_LIEU = {"salle": "main room", "loge": "dressing room", "ruelle": "alley", "bureau": "office", "regie": "control booth"}
PRENOM = {"arthur": "Arthur", "clara": "Clara", "victor": "Victor", "miles": "Miles", "sam": "Sam", "salle": "The room", "perrin": "Officer Perrin"}
RAISON = {"heure": "time", "lieu": "place", "objet": "object"}
PIECES = {x["id"]: x for k in ("indices", "temoignages", "confrontations", "documents") for x in A[k]}
# Le visage de chaque carte qui parle : c parle, d trahit, b ferme les yeux.
HUMEUR = {"T1": "c", "T2": "c", "T3": "c", "T4": "d", "T5": "c", "T6": "b", "T7": "c", "T8": "c",
          "X1": "d", "X2": "d", "X3": "d", "X6": "b", "X7": "c", "X8": "a", "X9": "b"}


def heure(hhmm):
    h, m = map(int, hhmm.split(":"))
    return f"{(h - 1) % 12 + 1}:{m:02d}"


def nom(code):
    p = PIECES[code]
    return p.get("nom") or f"{PRENOM[p['qui']]}, “{p['sujet']}”"


def decoupe(txt):
    """Le nom en lettres decoupees, comme dans les dialogues du jeu."""
    return '<span class="decoupees">' + "".join(
        '<span class="vide"></span>' if c == " " else f'<span style="--rot:{((i * 37) % 7 - 3) * 1.3:.1f}deg">{c}</span>' for i, c in enumerate(txt.upper())) + "</span>"


# -------------------------------------------------------- les cartes
def carte(classe, code, vue, titre, texte, sorte):
    etiquette = f'<span class="code">{code}</span>' if code else ""
    return (f'<div class="carte {classe}"><div class="cadre"><div class="vue">{vue}</div>{etiquette}'
            f'<div class="corps"><h2>{titre}</h2>{texte}<span class="sorte">{sorte}</span></div></div></div>')


def dit(texte):
    """Between quotes. A quote inside the quote takes single ones."""
    return f'“{texte.replace("“", "‘").replace("”", "’")}”'


def regard(qui, code):
    """Une bande du visage, des yeux a la bouche."""
    if qui in PERSOS:
        return visage(qui, HUMEUR.get(code, "c"), cadre(qui, 800, 62 / 32))
    if qui == "salle":
        # Cent vingt personnes dans le noir : des tetes, et une lampe.
        tetes = "".join(f'<circle cx="{(i * 23) % 206 + (i // 9) * 7}" cy="{30 + (i // 9) * 16}" r="{6 + i // 9}" fill="{"#fff" if i % 5 else "#b3121d" if i == 20 else "#8c8880"}" stroke="#0c0b0a" stroke-width="1.6"/>' for i in range(36))
        return f'<svg viewBox="0 0 206 76" preserveAspectRatio="xMidYMid slice"><rect width="206" height="76" fill="#0c0b0a"/>{tetes}</svg>'
    # L'agent Perrin : une casquette et une lampe torche.
    return ('<svg viewBox="0 0 206 76" preserveAspectRatio="xMidYMid slice"><rect width="206" height="76" fill="#0c0b0a"/><path d="M118 46L206 8V84Z" fill="#fff"/>'
            '<path d="M96 40H118V52H96Z" fill="#8c8880"/><path d="M34 34C34 12 82 12 82 34L92 38V42H30V38Z" fill="#fff"/><circle cx="58" cy="26" r="4.6" fill="#b3121d"/><path d="M38 44H80C80 62 70 72 59 72S38 62 38 44Z" fill="#fff"/><path d="M60 44H80C80 62 70 72 59 72C68 64 66 54 60 44Z" fill="#0c0b0a"/><path d="M42 50H54" stroke="#0c0b0a" stroke-width="2.4"/></svg>')


def cartes():
    c = []
    for p in A["personnages"]:
        c.append(carte("suspect", "", visage(p["id"], "a", "40 20 920 930"), decoupe(p["nom"]),
                       f'<p><i>{p["metier"]}, {p["age"]}.</i></p><p style="margin-top:.8mm">{p["ligne"]}</p>', "The victim" if p.get("victime") else "Suspect"))
    for x in A["lieux"]:
        vue = LIEUX[x["id"]]()
        if x.get("ferme"):
            vue += '<span class="tampon" style="right:3mm;top:17mm">Locked</span>'
        c.append(carte("lieu", "", vue, x["nom"], f'<p>{x["texte"]}</p>', "Place"))
    for x in A["indices"]:
        c.append(carte("indice", x["id"], indice(x["id"]), x["nom"], f'<p>{x["texte"]}</p>', f'Clue, {NOM_LIEU[x["lieu"]]}'))
    for x in A["temoignages"]:
        c.append(carte("dit", x["id"], regard(x["qui"], x["id"]), x["sujet"], f'<p>{dit(x["texte"])}</p>' if x["qui"] != "salle" else f'<p>{x["texte"]}</p>', f'Statement, {PRENOM[x["qui"]]}'))
    for x in A["confrontations"]:
        don = {"D9": "Hand over the letter, D9", "D10": "Hand over the receipt, D10", "regie": "Open the control booth"}.get((x["donne"] or [""])[0], f'Confrontation, {PRENOM[x["qui"]]}')
        c.append(carte("x", x["id"], regard(x["qui"], x["id"]), x["sujet"], f'<p>{dit(x["texte"])}</p>', don))
    assert len(c) == 40, len(c)
    traits = "".join(f'<i class="coupe" style="left:{8.5 + 70 * i - .06}mm;{b}:1.5mm;width:.12mm;height:4mm"></i>' for i in range(5) for b in ("top", "bottom"))
    traits += "".join(f'<i class="coupe" style="top:{7 + 98 * i - .06}mm;{b}:2mm;height:.12mm;width:5mm"></i>' for i in range(3) for b in ("left", "right"))
    verso = page(f'{traits}<div class="grille">{"".join(dos() for _ in range(8))}</div>', "paysage planche")
    feuilles = []
    for i in range(0, 40, 8):
        feuilles += [page(f'{traits}<div class="grille">{"".join(c[i:i + 8])}</div>', "paysage planche"), verso]
    return feuilles


# ---------------------------------------------------------- les fiches
def fiches():
    f = []
    heures = ["10:30", "10:40", "10:50", "11:00", "11:10", "11:20", "11:30"]
    for p in A["personnages"]:
        elle, mort = p["id"] == "clara", p.get("victime")
        dit_, prouve = ("What people say", "What we can prove") if mort else (("What she says" if elle else "What he says"), "What we can prove")
        f.append(page(f'''<div class="bandeau"><b>Case 39</b><span>The Black Velvet, Saturday, November 17, 1934</span><span>{"VICTIM" if mort else "SUSPECT"}</span></div>
<div class="fiche-haut"><div class="photo-fiche">{visage(p["id"])}</div><div><h1>{decoupe(p["nom"])}</h1><p class="metier">{p["metier"]}, {p["age"]}</p><p class="une">{p["ligne"]}</p>
<h3>What we know</h3><ul class="puces">{"".join(f"<li>{x}</li>" for x in p["connu"])}</ul><h3>Distinguishing mark</h3><p>{p["signe"]}</p></div></div>
<h3 style="margin-top:8mm">{"His last hours" if mort else ("Where was she?" if elle else "Where was he?")}</h3>
<table class="temps"><tr><th></th>{"".join(f"<th>{h}</th>" for h in heures)}</tr><tr><td>{dit_}</td>{"<td></td>" * 7}</tr><tr><td>{prouve}</td>{"<td></td>" * 7}</tr></table>
<h3>Notes</h3>{lignes(9 if mort else 10, 7.9, "trait clair")}''', "fiche"))
    return f


# ------------------------------------------------------ les enqueteurs
TASSE = '<svg viewBox="0 0 40 34" style="width:25mm"><path d="M4 8H30V20C30 28 25 31 17 31S4 28 4 20Z" fill="#fff" stroke="#0c0b0a" stroke-width="1.6"/><path d="M30 12C38 10 38 23 29 22" fill="none" stroke="#0c0b0a" stroke-width="1.6"/><path d="M11 5q2 -2 0 -4M18 5q2 -2 0 -4" fill="none" stroke="#0c0b0a" stroke-width="1"/></svg>'


def enqueteurs():
    b = A["briefing"]
    f = [page(f'''<div class="bandeau"><b>Case 39</b><span>Harbor Homicide Squad</span><span>CONFIDENTIAL</span></div>
<h1 style="font-size:46pt;margin:16mm 0 3mm">{A["titre"]}</h1><p style="font:italic 15pt 'Old Standard TT';margin-bottom:17mm">{b["entete"]}</p>
<div class="lettre" style="width:148mm">{"".join(f"<p>{t}</p>" for t in b["texte"])}<p style="margin-top:12mm;font:28pt/1 'Homemade Apple'">Hale</p><p style="margin-top:1mm">{b["signature"]}</p></div>
<svg viewBox="0 0 60 60" style="position:absolute;right:15mm;bottom:22mm;width:46mm;opacity:.62"><circle cx="30" cy="30" r="25" fill="none" stroke="#8a6a45" stroke-width="2.4" stroke-dasharray="118 8 24 7"/><circle cx="31" cy="30" r="23" fill="none" stroke="#8a6a45" stroke-width=".6"/></svg>''')]
    regles = [
        ("Search", "Say where you are going. You get everything that is there. You can go anywhere, as often as you like, except where it's locked."),
        ("Question", "Ask for a suspect. You get their statements, then you can ask them anything you like. <b>Only what is written on a card counts as evidence.</b>"),
        ("Connect", "A link is two pieces that, side by side, say more than either one alone. Show them, say what doesn't fit, <b>the time, the place or the object</b>, and explain it in one sentence."),
        ("Three at a time", "Write your links in the notebook. When you have three, put them forward together. The only answers are “all three hold” and “it doesn't hold”. The first refusal is free."),
        ("Drink your coffee", "Three sips for the whole case. Each one buys a hint, and costs a point. The more you sip on the same link, the sharper the hint."),
        ("File your report", "When you are sure, and not before, fill in the report: <b>who, how, why</b>. You only get one."),
    ]
    f.append(page(f'''<div class="regles-tete"><h1>How to investigate</h1><div class="insp">{visage("inspecteur", "d", cadre("inspecteur", 720, 1, -60))}</div></div>{"".join(f'<div class="regle"><span class="num">{i}</span><div><h3>{t}</h3><p>{x}</p></div></div>' for i, (t, x) in enumerate(regles, 1))}
<div class="encart rouge" style="margin-top:6mm;font-size:12.6pt"><p><b>Objects, documents and records never lie.</b> People do.</p><p>One person killed Arthur Vance, and acted alone. It's Clara, Victor, Miles or Sam.</p></div>
<h3 style="margin-top:7mm">Your coffee</h3><p style="margin-bottom:4mm">Cross out a cup for every sip.</p><div class="tasses">{TASSE * 3}</div>'''))
    rangs = "".join(f'<tr{" class=trio" if i % 3 == 1 else ""}><td style="text-align:center;font:15pt Limelight">{i}</td><td></td><td></td><td style="line-height:1.9"><span class="case"></span>time<br><span class="case"></span>place<br><span class="case"></span>object</td><td></td></tr>' for i in range(1, 10))
    f.append(page(f'''<h1>The link notebook</h1><p style="margin:3mm 0 5mm">Nine links to find. Put them forward three at a time, in any order you like.</p>
<table class="liens"><tr><th style="width:11mm"></th><th style="width:24mm">One piece</th><th style="width:24mm">Another</th><th style="width:29mm">What doesn't fit</th><th>Why</th></tr>{rangs}</table>'''))
    minutes = [f"{(22 + m // 60) - 12}:{m % 60:02d}" for m in range(30, 91, 5)]
    f.append(page(f'''<h1>The night, minute by minute</h1><p style="margin:3mm 0 5mm">Who was where? Write what you're told in pencil, and what you prove in ink.</p>
<table class="frise"><tr><th></th>{"".join(f"<th>{n}</th>" for n in ("Arthur", "Clara", "Victor", "Miles", "Sam"))}</tr>{"".join(f'<tr{" class=plein" if i % 2 == 0 else ""}><td>{h}</td>{"<td></td>" * 5}</tr>' for i, h in enumerate(minutes))}</table>'''))
    q = [("Who", "The killer's name.", 1), ("How", "With what. And how the whole room could hear Arthur until 11:20.", 5), ("Why", "What this person had to lose, or to take back.", 5)]
    f.append(page(f'''<div class="bandeau"><b>Case 39</b><span>Harbor Homicide Squad</span><span>FINAL REPORT</span></div><div class="rapport"><h1 style="margin-bottom:3mm">To the District Attorney</h1><p style="margin-bottom:8mm">In the matter of Arthur Vance, I, the undersigned, Inspector <span style="display:inline-block;width:62mm;border-bottom:.25mm solid"></span>, conclude as follows.</p>
{"".join(f'<div class="champ"><h2>{t}</h2><p class="gris">{x}</p>{lignes(n)}</div>' for t, x, n in q)}
<div class="deux" style="margin-top:12mm"><div><p>Time of report</p><div class="ligne" style="height:11mm"></div></div><div><p>Signature</p><div class="ligne" style="height:11mm"></div></div></div></div>'''))
    return f


# ----------------------------------------------------------- le meneur
def ouverts(valides):
    """Les liens qu'on peut trouver, une fois `valides` confirmes."""
    from verifier import pieces_visibles
    v = pieces_visibles(A, valides)
    return [l["n"] for l in A["liens"] if l["n"] not in valides and l["a"] in v and any(b in v for b in l["b"])]


def meneur():
    v = A["verite"]
    liens = {l["n"]: l for l in A["liens"]}
    pied = lambda n: f'<div class="pied"><span>Case 39, game master\'s booklet</span><span>{n}</span></div>'
    depart = [x["id"] for x in A["documents"] if x["ou"] == "depart"]
    f = [page(f'''<div style="height:100%;display:flex;flex-direction:column;justify-content:center;text-align:center"><p style="font:15pt Limelight">Case 39</p><h1 style="font-size:50pt;margin:4mm 0 14mm">{A["titre"]}</h1>
<div style="width:92mm;height:92mm;margin:0 auto 16mm;overflow:hidden;border:1mm solid #0c0b0a">{LIEUX["regie"]().replace('class="decor"', 'class="decor" style="width:100%;height:100%"')}</div>
<div class="encart rouge" style="width:130mm;margin:0 auto;font-size:14pt"><p><b>Game master's booklet.</b></p><p>Everything is in here: the killer, the how, the why. If you are investigating, close it now.</p></div></div>''')]
    f.append(page(f'''<h1>Before you play</h1><p style="margin:3mm 0">One game master, one to four investigators, about an hour. The game master holds the cards, plays the suspects and checks the links.</p>
<h2 style="margin-top:6mm">Setting up, ten minutes</h2><ul class="puces">
<li>Cut out the forty cards, and documents D3, D5, D7, D8, D9, D10 and D12.</li>
<li>Give the investigators their booklet, the five character sheets, the cards of the five characters and the five places, and documents <b>{", ".join(depart)}</b>.</li>
<li>Keep the rest in a pile, sorted like this:</li></ul>
<table style="margin:2mm 0 4mm"><tr><th style="width:50mm">When they say</th><th>You give</th></tr>
{"".join(f'<tr><td><b>{x["nom"]}</b></td><td>{", ".join(x["contient"])}{" <i>(only after card X4)</i>" if x.get("ferme") else ""}</td></tr>' for x in A["lieux"])}
{"".join(f'<tr><td><b>We question {PRENOM[q]}</b></td><td>{", ".join(t["id"] for t in A["temoignages"] if t["qui"] == q)}</td></tr>' for q in ("sam", "clara", "victor", "miles"))}
<tr><td><b>A link holds</b></td><td>its red card, X1 to X9, and whatever that card hands over</td></tr></table>
<h2 style="margin-top:6mm">Starting the game</h2><p>Read the Captain's letter out loud. Put the floor plan in the middle. Ask: “Where do we start?”</p>
<h2 style="margin-top:6mm">Three rules for you</h2><ul class="puces">
<li><b>Never make up a time or a place.</b> If they ask something this booklet doesn't answer, the suspect dodges: “I don't remember”, “Ask Sam”.</li>
<li><b>Never say which link is wrong.</b> “It doesn't hold”, and that's all.</li>
<li><b>If the explanation is right, the link is right</b>, even if the box they ticked isn't the one you have.</li></ul>
<h3>When fewer than three links are open</h3><p>The next page tells you which ones are open. If there are only two, or one, say so: “That's all there is for now. I'll take them as they are.”</p>{pied(2)}''', "meneur"))
    debut = ouverts(set())
    rows = "".join(f'''<tr><td class="h" style="font-size:13pt"><span class="case" style="width:4.4mm;height:4.4mm"></span>{n}</td><td><span class="k">{l["a"]}</span> + <span class="k">{l["b"][0]}</span>{f'<br><span class="gris">or {", ".join(l["b"][1:])}</span>' if len(l["b"]) > 1 else ""}</td><td>{RAISON[l["raison"]]}</td><td>{l["dire"]}</td><td class="h">{l["donne"]}{"".join("<br>+ " + ("booth" if d == "regie" else d) for d in PIECES[l["donne"]]["donne"])}</td><td>{"start" if n in debut else "after " + next(m["donne"] for m in A["liens"] if n in ouverts({m["n"]}) and n not in debut)}</td></tr>''' for n, l in liens.items())
    f.append(page(f'''<h1>The nine links</h1><p style="margin:2mm 0 4mm">Tick them as they hold. The first piece is always the same, the second can vary.</p>
<table><tr><th style="width:15mm">Link</th><th style="width:30mm">Pieces</th><th style="width:15mm">Reason</th><th>What you need to hear</th><th style="width:18mm">Gives</th><th style="width:20mm">Open</th></tr>{rows}</table>
<div class="encart" style="font-size:10.4pt"><p><b>Refused trios</b> &nbsp; <span class="case"></span> free &nbsp; <span class="case"></span> −1 &nbsp; <span class="case"></span> −1 &nbsp; <span class="case"></span> −1 &nbsp; <span class="case"></span> −1 &nbsp;&nbsp;&nbsp; <b>Sips</b> &nbsp; <span class="case"></span> −1 &nbsp; <span class="case"></span> −1 &nbsp; <span class="case"></span> −1</p></div>
<p>How to read the “Open” column: a link marked “start” can be found right away. A link marked “after X3” has to wait until card X3 has been handed over.</p>{pied(3)}''', "meneur"))
    f.append(page(f'''<h1>The coffee</h1><p style="margin:2mm 0 4mm">Pick an open link, the one they are closest to, and read hint 1. If they sip again on the same link, hint 2, then hint 3. Cup empty: “It's cold. Like you.”</p>
<table><tr><th style="width:10mm">Link</th><th>Hint 1</th><th>Hint 2</th><th>Hint 3</th></tr>{"".join(f'<tr><td class="h" style="font-size:13pt">{n}</td>{"".join(f"<td>{i}</td>" for i in l["indices"])}</tr>' for n, l in liens.items())}</table>
<h2 style="margin-top:8mm">If they are lost</h2><ul class="puces"><li>“Did you search everywhere?” The dressing room and the coat check often get forgotten.</li><li>“Fill in the night, minute by minute.” That's often where it all clicks.</li><li>After forty-five minutes, give them a hint 2, free of charge.</li></ul>{pied(4)}''', "meneur"))
    joue = lambda q: (lambda p: f'''<div class="joue">{visage(q, "a", "60 0 880 1120")}<div><h3>{p["nom"]}{", the killer" if q == v["coupable"] else ""}</h3><p><b>Voice.</b> {p["jeu"]["voix"]}</p><p><b>Wants.</b> {p["jeu"]["veut"]}</p><p><b>Hides.</b> {p["jeu"]["cache"]}</p><div class="qr">{"".join(f"<p><i>{a}</i> “{r}”</p>" for a, r, *_ in p["jeu"]["questions"])}{f'<p><i>Before the first clue is found</i> “{p["jeu"]["avant_indice"]}”</p>' if "avant_indice" in p["jeu"] else ""}</div></div></div>''')(PERSOS[q])
    f.append(page(f'<h1>Playing the suspects</h1><p style="margin:2mm 0 5mm">Hand over their cards first. Then improvise with this.</p>{joue("sam")}{joue("clara")}{pied(5)}', "meneur"))
    f.append(page(f'''{joue("victor")}{joue("miles")}<div class="encart rouge"><p><b>Miles is your best part.</b> He helps, he's polite, he corrects your wrong notes. Don't make him shifty: the nicer he is, the better the ending.</p></div>{pied(6)}''', "meneur"))
    f.append(page(f'''<h1>The truth</h1><p style="margin:3mm 0 4mm;font-size:12pt">{v["resume"]}</p><table>{"".join(f'<tr><td class="h" style="width:44mm">{h}</td><td>{t}</td></tr>' for h, t in v["chronologie"])}</table>{pied(7)}''', "meneur"))
    f.append(page(f'''<h1>The ending</h1><h2 style="margin-top:5mm">The report, out of 12</h2><table>{"".join(f'<tr><td style="width:32mm"><b>{a}</b></td><td>{b}</td><td class="h" style="width:22mm">{n} points</td></tr>' for a, b, n in A["bareme"])}<tr><td><b>Minus</b></td><td>one point per sip, and one per refused trio from the second on</td><td></td></tr></table>
<p style="margin:3mm 0 0">{", ".join(f"<b>{n}{' and up' if 0 < n < 12 else ''}</b>: {r}" for n, r in A["rangs"])}.</p>
<h2 style="margin-top:7mm">Why not someone else</h2><table>{"".join(f'<tr><td style="width:32mm"><b>{a}</b></td><td>{b}</td></tr>' for a, b in v["pourquoi_pas"])}</table>
<div class="encart" style="margin-top:7mm"><h3 style="margin-top:0">If they got it, read slowly</h3>{"".join(f"<p>{t}</p>" for t in v["epilogue"])}</div>
<div class="encart"><h3 style="margin-top:0">If they accused somebody else</h3><p>{v["rate"]}</p><p class="gris">Then tell them the truth, page 7.</p></div>{pied(8)}''', "meneur"))
    questions = [("When did they suspect Miles, and because of what?", 2), ("The first link they found, the last one?", 1), ("Where did they get stuck, and for how long?", 2), ("A card that was useless, or misleading?", 2),
                 ("A line that got a laugh, or a chill?", 1), ("Did they try to link everything with everything?", 1), ("What should change before writing the first line of code?", 3)]
    f.append(page(f'''<h1>Playtest sheet</h1><p style="margin:2mm 0 4mm">Fill it in right after the game, while it's fresh. This sheet decides whether the case deserves to be coded.</p>
<div class="deux" style="grid-template-columns:2fr 1fr 1fr"><div><p>Player</p><div class="ligne" style="height:8mm"></div></div><div><p>Date</p><div class="ligne" style="height:8mm"></div></div><div><p>Length</p><div class="ligne" style="height:8mm"></div></div></div>
{"".join(f'<h3 style="font-size:11.6pt">{t}</h3>{lignes(n, 9)}' for t, n in questions)}
<h3 style="font-size:11.6pt">Would they play a second case?</h3><p>{"&nbsp;&nbsp;&nbsp;".join(f'<span class="case"></span>{x}' for x in ("no", "maybe", "yes", "tonight"))}</p>{pied(9)}''', "meneur"))
    return f


# -------------------------------------------------------- la fiche md
def fiche_md():
    v = A["verite"]
    l = ["<!-- Fabrique par atelier/fabriquer.py depuis affaire/the-last-note.json : ne pas modifier a la main. -->", "",
         f"# Affaire 1 : {A['titre']}", "",
         "> **Attention, tout est dedans** : le coupable, le comment, le pourquoi.", ">",
         "> L'affaire est en anglais, comme le jeu. La version française d'origine est dans [affaire/fr/](../affaire/fr/la-derniere-note.json).", "",
         f"{A['date']}, {A['club']}.", "", "## The truth", "", v["resume"], "", "| When | What |", "|---|---|"]
    l += [f"| {a} | {b} |" for a, b in v["chronologie"]]
    l += ["", "## The characters", "", "| Who | Age | Job | What they hide | Their red |", "|---|---|---|---|---|"]
    l += [f"| **{p['nom']}** | {p['age']} | {p['metier']} | {p['jeu']['cache'] if 'jeu' in p else 'He is dead.'} | {p['signe']} |" for p in A["personnages"]]
    l += ["", "## The places", "", "| Place | What you find there |", "|---|---|"]
    l += [f"| **{x['nom']}**{' (locked at first)' if x.get('ferme') else ''} | {', '.join(f'{c} {nom(c)}' for c in x['contient'])} |" for x in A["lieux"]]
    l += ["", "## The nine links", "", "| Link | Pieces | Reason | What it proves | Gives |", "|---|---|---|---|---|"]
    l += [f"| {x['n']} | {x['a']} + {' or '.join(x['b'])} | {RAISON[x['raison']]} | {x['dire']} | {x['donne']} |" for x in A["liens"]]
    for titre, cle in (("The clues", "indices"), ("The statements", "temoignages"), ("The confrontations", "confrontations")):
        l += ["", f"## {titre}", ""] + [f"- **{x['id']}, {nom(x['id'])}.** {x['texte']}" for x in A[cle]]
    l += ["", "## The documents", ""] + [f"- **{x['id']}, {x['nom']}.** {'Given at the start.' if x['ou'] == 'depart' else 'With card ' + x['ou'] + '.' if x['ou'].startswith('X') else 'In the ' + NOM_LIEU[x['ou']] + '.'}" for x in A["documents"]]
    l += ["", "## Why only one culprit", "", f"The fake solo needs a hand every four minutes, from {heure(A['faits']['changements'][0])} to {heure(A['faits']['fin_solo'])}.", ""] + [f"- **{a}**: {b}" for a, b in v["pourquoi_pas"]]
    return "\n".join(l) + "\n"


KIT = {"0-characters": lambda: planche(PERSOS), "1-GAME-MASTER-do-not-read-if-you-play": meneur, "2-investigators": enqueteurs,
       "3-character-sheets": fiches, "4-documents": tous, "5-cards": cartes}


def main(choix):
    from playwright.sync_api import sync_playwright
    (RACINE / "docs").mkdir(exist_ok=True)
    (RACINE / "docs" / "2-affaire-1.md").write_text(fiche_md(), encoding="utf-8")
    sortie = RACINE / "imprimer"
    sortie.mkdir(exist_ok=True)
    with sync_playwright() as p:
        nav = p.chromium.launch(channel="chromium")
        for nom_pdf, f in KIT.items():
            if choix and not any(c in nom_pdf for c in choix):
                continue
            pages = f()
            paysage = "paysage" in pages[0]
            html = ICI / f"_{nom_pdf}.html"
            html.write_text(f'<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Case 39, {nom_pdf[2:]}</title><link rel="stylesheet" href="style.css"><style>@page{{size:{"297mm 210mm" if paysage else "210mm 297mm"};margin:0}}.sans-marge{{padding:0}}</style><body>{"".join(pages)}</body></html>', encoding="utf-8")
            o = nav.new_page(device_scale_factor=2.6)
            o.goto(html.as_uri())
            o.evaluate("document.fonts.ready")
            manque = o.evaluate("[...document.fonts].filter(f => f.status === 'error').map(f => f.family)")
            assert not manque, f"polices introuvables : {manque}"
            # Rien ne doit depasser : ni d'une carte, ni d'une page.
            trop = o.evaluate("""[...document.querySelectorAll('.carte .corps, .page')].filter(n => n.scrollHeight > n.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1)
                .map(n => (n.closest('.carte')?.querySelector('.code, h2')?.textContent ?? 'page ' + ([...document.querySelectorAll('.page')].indexOf(n) + 1)) + ' +' + Math.round((n.scrollHeight - n.clientHeight) / 3.78) + ' mm')""")
            if nom_pdf.startswith("0"):
                o.set_viewport_size({"width": 1123, "height": 794})
                o.screenshot(path=str(sortie / f"{nom_pdf}.png"), clip={"x": 0, "y": 0, "width": 1122.5, "height": 793.7})
            o.pdf(path=str(sortie / f"{nom_pdf}.pdf"), prefer_css_page_size=True, print_background=True)
            o.close()
            html.unlink()
            print(f"{nom_pdf}.pdf, {len(pages)} pages" + (f", DEPASSE : {trop}" if trop else ""))
        nav.close()


if __name__ == "__main__":
    main(sys.argv[1:])
