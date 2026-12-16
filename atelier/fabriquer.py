"""Fabrique le kit a imprimer et la fiche de l'affaire, depuis affaire/*.json.

    python atelier/fabriquer.py            les cinq PDF et docs/2-affaire-1.md
    python atelier/verifier.py             l'affaire se resout, et d'une seule facon

Il faut Python 3.12, et une fois : pip install playwright && playwright install chromium
"""
import json
import sys
from pathlib import Path

from decors import LIEUX, dos, indice
from documents import lignes, page, tous
from planche import planche
from portraits import portrait

ICI = Path(__file__).parent
RACINE = ICI.parent
A = json.loads((RACINE / "affaire" / "la-derniere-note.json").read_text(encoding="utf-8"))
PERSOS = {p["id"]: p for p in A["personnages"]}
LIEU = {x["id"]: x for x in A["lieux"]}
NOM_LIEU = {"salle": "la salle", "loge": "la loge", "ruelle": "la ruelle", "bureau": "le bureau", "regie": "la régie"}
PRENOM = {"arthur": "Arthur", "clara": "Clara", "victor": "Victor", "miles": "Miles", "sam": "Sam", "salle": "La salle", "perrin": "L'agent Perrin"}
PIECES = {x["id"]: x for k in ("indices", "temoignages", "confrontations", "documents") for x in A[k]}
REGARD = {"clara": "48 146 206 76", "victor": "48 146 206 76", "miles": "48 142 206 76", "sam": "48 142 206 76", "arthur": "48 130 206 76"}


def nom(code):
    p = PIECES[code]
    return p.get("nom") or f"{PRENOM[p['qui']]}, « {p['sujet']} »"


# -------------------------------------------------------- les cartes
def carte(classe, code, vue, titre, texte, sorte):
    etiquette = f'<span class="code">{code}</span>' if code else ""
    return (f'<div class="carte {classe}"><div class="cadre"><div class="vue">{vue}</div>{etiquette}'
            f'<div class="corps"><h2>{titre}</h2>{texte}<span class="sorte">{sorte}</span></div></div></div>')


def dit(texte):
    """Entre guillemets. Une citation dans la citation prend les anglais."""
    return f'« {texte.replace("« ", "“").replace(" »", "”")} »'


def regard(qui):
    if qui in REGARD:
        return portrait(qui, REGARD[qui])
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
        c.append(carte("suspect", "", portrait(p["id"], "0 30 300 272"), p["nom"],
                       f'<p><i>{p["metier"]}, {p["age"]} ans.</i></p><p style="margin-top:.8mm">{p["ligne"]}</p>', "La victime" if p.get("victime") else "Suspect"))
    for x in A["lieux"]:
        vue = LIEUX[x["id"]]()
        if x.get("ferme"):
            vue += '<span class="tampon" style="right:3mm;top:17mm">Fermée</span>'
        c.append(carte("lieu", "", vue, x["nom"], f'<p>{x["texte"]}</p>', "Lieu"))
    for x in A["indices"]:
        c.append(carte("indice", x["id"], indice(x["id"]), x["nom"], f'<p>{x["texte"]}</p>', f'Indice, {NOM_LIEU[x["lieu"]]}'))
    for x in A["temoignages"]:
        c.append(carte("dit", x["id"], regard(x["qui"]), x["sujet"], f'<p>{dit(x["texte"])}</p>' if x["qui"] != "salle" else f'<p>{x["texte"]}</p>', f'Déclaration, {PRENOM[x["qui"]]}'))
    for x in A["confrontations"]:
        don = {"D9": "Remettre la lettre, D9", "D10": "Remettre le reçu, D10", "regie": "Ouvrir la régie"}.get((x["donne"] or [""])[0], f'Confrontation, {PRENOM[x["qui"]]}')
        c.append(carte("x", x["id"], regard(x["qui"]), x["sujet"], f'<p>{dit(x["texte"])}</p>', don))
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
    heures = ["22 h 30", "22 h 40", "22 h 50", "23 h", "23 h 10", "23 h 20", "23 h 30"]
    for p in A["personnages"]:
        elle, mort = p["id"] == "clara", p.get("victime")
        dit, prouve = ("Ce qu'on raconte", "Ce qu'on prouve") if mort else (("Ce qu'elle dit" if elle else "Ce qu'il dit"), "Ce qu'on prouve")
        f.append(page(f'''<div class="bandeau"><b>Dossier 34</b><span>Le Velours Noir, samedi 17 novembre 1934</span><span>{"VICTIME" if mort else "SUSPECT"}</span></div>
<div class="fiche-haut"><div class="photo-fiche">{portrait(p["id"], "0 20 300 380")}</div><div><h1>{p["nom"]}</h1><p class="metier">{p["metier"]}, {p["age"]} ans</p><p class="une">{p["ligne"]}</p>
<h3>Ce qu'on sait</h3><ul class="puces">{"".join(f"<li>{x}</li>" for x in p["connu"])}</ul><h3>Signe particulier</h3><p>{p["signe"]}</p></div></div>
<h3 style="margin-top:8mm">{"Ses dernières heures" if mort else ("Où était-elle ?" if elle else "Où était-il ?")}</h3>
<table class="temps"><tr><th></th>{"".join(f"<th>{h}</th>" for h in heures)}</tr><tr><td>{dit}</td>{"<td></td>" * 7}</tr><tr><td>{prouve}</td>{"<td></td>" * 7}</tr></table>
<h3>Notes</h3>{lignes(10, 7.9, "trait clair")}''', "fiche"))
    return f


# ------------------------------------------------------ les enqueteurs
TASSE = '<svg viewBox="0 0 40 34" style="width:25mm"><path d="M4 8H30V20C30 28 25 31 17 31S4 28 4 20Z" fill="#fff" stroke="#0c0b0a" stroke-width="1.6"/><path d="M30 12C38 10 38 23 29 22" fill="none" stroke="#0c0b0a" stroke-width="1.6"/><path d="M11 5q2 -2 0 -4M18 5q2 -2 0 -4" fill="none" stroke="#0c0b0a" stroke-width="1"/></svg>'


def enqueteurs():
    b = A["briefing"]
    f = [page(f'''<div class="bandeau"><b>Dossier 34</b><span>Brigade criminelle du port</span><span>CONFIDENTIEL</span></div>
<h1 style="font-size:46pt;margin:16mm 0 3mm">{A["titre"]}</h1><p style="font:italic 15pt 'Old Standard TT';margin-bottom:17mm">{b["entete"]}</p>
<div class="lettre" style="width:148mm">{"".join(f"<p>{t}</p>" for t in b["texte"])}<p style="margin-top:12mm;font:28pt/1 'Homemade Apple'">Hale</p><p style="margin-top:1mm">{b["signature"]}</p></div>
<svg viewBox="0 0 60 60" style="position:absolute;right:15mm;bottom:22mm;width:46mm;opacity:.62"><circle cx="30" cy="30" r="25" fill="none" stroke="#8a6a45" stroke-width="2.4" stroke-dasharray="118 8 24 7"/><circle cx="31" cy="30" r="23" fill="none" stroke="#8a6a45" stroke-width=".6"/></svg>''')]
    regles = [
        ("Fouiller", "Dites où vous allez. On vous donne tout ce qui s'y trouve. Vous pouvez aller partout, autant de fois que vous voulez, sauf là où c'est fermé."),
        ("Interroger", "Demandez un suspect. Il vous donne ses déclarations, puis vous pouvez lui poser les questions que vous voulez. <b>Seul ce qui est écrit sur une carte compte comme une preuve.</b>"),
        ("Relier", "Un lien, ce sont deux pièces qui, côte à côte, disent plus que chacune seule. Montrez-les, dites ce qui cloche, <b>l'heure, le lieu ou l'objet</b>, et expliquez en une phrase."),
        ("Valider par trois", "Notez vos liens dans le carnet. Quand vous en avez trois, proposez-les ensemble. On vous répond seulement « les trois tiennent » ou « ça ne tient pas ». Le premier refus est gratuit."),
        ("Boire son café", "Trois gorgées pour toute l'affaire. Chacune donne une piste, et coûte un point. Plus vous insistez sur le même lien, plus la piste est précise."),
        ("Rendre son rapport", "Quand vous êtes sûr, et pas avant, remplissez le rapport : <b>qui, comment, pourquoi</b>. Il n'y en a qu'un."),
    ]
    f.append(page(f'''<h1 style="margin-bottom:8mm">Comment enquêter</h1>{"".join(f'<div class="regle"><span class="num">{i}</span><div><h3>{t}</h3><p>{x}</p></div></div>' for i, (t, x) in enumerate(regles, 1))}
<div class="encart rouge" style="margin-top:8mm;font-size:12.6pt"><p><b>Les objets, les documents et les relevés ne mentent jamais.</b> Les gens, si.</p><p>Une seule personne a tué Arthur Vance, et elle a agi seule. C'est Clara, Victor, Miles ou Sam.</p></div>
<h3 style="margin-top:9mm">Votre café</h3><p style="margin-bottom:4mm">Rayez une tasse à chaque gorgée.</p><div class="tasses">{TASSE * 3}</div>'''))
    rangs = "".join(f'<tr{" class=trio" if i % 3 == 1 else ""}><td style="text-align:center;font:15pt Limelight">{i}</td><td></td><td></td><td style="line-height:1.9"><span class="case"></span>heure<br><span class="case"></span>lieu<br><span class="case"></span>objet</td><td></td></tr>' for i in range(1, 10))
    f.append(page(f'''<h1>Le carnet de liens</h1><p style="margin:3mm 0 5mm">Neuf liens à trouver. Proposez-les par trois, dans l'ordre que vous voulez.</p>
<table class="liens"><tr><th style="width:11mm"></th><th style="width:24mm">Une pièce</th><th style="width:24mm">Une autre</th><th style="width:29mm">Ce qui cloche</th><th>Pourquoi</th></tr>{rangs}</table>'''))
    minutes = [f"{22 + m // 60} h{f' {m % 60:02d}' if m % 60 else ''}" for m in range(30, 91, 5)]
    f.append(page(f'''<h1>La soirée, minute par minute</h1><p style="margin:3mm 0 5mm">Qui était où ? Écrivez au crayon ce qu'on vous dit, et à l'encre ce que vous prouvez.</p>
<table class="frise"><tr><th></th>{"".join(f"<th>{n}</th>" for n in ("Arthur", "Clara", "Victor", "Miles", "Sam"))}</tr>{"".join(f'<tr{" class=plein" if i % 2 == 0 else ""}><td>{h}</td>{"<td></td>" * 5}</tr>' for i, h in enumerate(minutes))}</table>'''))
    q = [("Qui", "Le nom de l'assassin.", 1), ("Comment", "Avec quoi. Et comment la salle a pu entendre Arthur jusqu'à 23 h 20.", 5), ("Pourquoi", "Ce que cette personne avait à perdre, ou à reprendre.", 5)]
    f.append(page(f'''<div class="bandeau"><b>Dossier 34</b><span>Brigade criminelle du port</span><span>RAPPORT FINAL</span></div><div class="rapport"><h1 style="margin-bottom:3mm">Au procureur</h1><p style="margin-bottom:8mm">Dans l'affaire Arthur Vance, je soussigné, inspecteur <span style="display:inline-block;width:62mm;border-bottom:.25mm solid"></span>, conclus ce qui suit.</p>
{"".join(f'<div class="champ"><h2>{t}</h2><p class="gris">{x}</p>{lignes(n)}</div>' for t, x, n in q)}
<div class="deux" style="margin-top:12mm"><div><p>Heure du rapport</p><div class="ligne" style="height:11mm"></div></div><div><p>Signature</p><div class="ligne" style="height:11mm"></div></div></div></div>'''))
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
    pied = lambda n: f'<div class="pied"><span>Dossier 34, livret du meneur</span><span>{n}</span></div>'
    depart = [x["id"] for x in A["documents"] if x["ou"] == "depart"]
    f = [page(f'''<div style="height:100%;display:flex;flex-direction:column;justify-content:center;text-align:center"><p style="font:15pt Limelight">Dossier 34</p><h1 style="font-size:50pt;margin:4mm 0 14mm">{A["titre"]}</h1>
<div style="width:92mm;height:92mm;margin:0 auto 16mm;overflow:hidden;border:1mm solid #0c0b0a">{LIEUX["regie"]().replace('class="decor"', 'class="decor" style="width:100%;height:100%"')}</div>
<div class="encart rouge" style="width:130mm;margin:0 auto;font-size:14pt"><p><b>Livret du meneur.</b></p><p>Tout est dedans : le coupable, le comment, le pourquoi. Si vous enquêtez, refermez maintenant.</p></div></div>''')]
    f.append(page(f'''<h1>Avant de jouer</h1><p style="margin:3mm 0">Un meneur, un à quatre enquêteurs, environ une heure. Le meneur tient les cartes, joue les suspects et vérifie les liens.</p>
<h2 style="margin-top:6mm">Préparer la table, dix minutes</h2><ul class="puces">
<li>Découpez les quarante cartes, et les documents D3, D5, D7, D8, D9, D10 et D12.</li>
<li>Donnez aux enquêteurs le livret, les cinq fiches, les cartes des cinq personnages et des cinq lieux, et les documents <b>{", ".join(depart)}</b>.</li>
<li>Gardez le reste en tas, rangé comme ceci :</li></ul>
<table style="margin:2mm 0 4mm"><tr><th style="width:44mm">Quand ils disent</th><th>Vous donnez</th></tr>
{"".join(f'<tr><td><b>{x["nom"]}</b></td><td>{", ".join(x["contient"])}{" <i>(seulement après la carte X4)</i>" if x.get("ferme") else ""}</td></tr>' for x in A["lieux"])}
{"".join(f'<tr><td><b>Interroger {PRENOM[q]}</b></td><td>{", ".join(t["id"] for t in A["temoignages"] if t["qui"] == q)}</td></tr>' for q in ("sam", "clara", "victor", "miles"))}
<tr><td><b>Un lien validé</b></td><td>sa carte rouge, de X1 à X9, et ce qu'elle remet</td></tr></table>
<h2 style="margin-top:6mm">Lancer la partie</h2><p>Lisez la lettre du commissaire à voix haute. Posez le plan au milieu. Demandez : « On commence par quoi ? »</p>
<h2 style="margin-top:6mm">Trois règles pour vous</h2><ul class="puces">
<li><b>N'inventez jamais une heure ni un lieu.</b> Si on vous pose une question sans réponse dans ce livret, le suspect esquive : « Je ne sais plus », « Demandez à Sam ».</li>
<li><b>Ne dites jamais quel lien est faux.</b> « Ça ne tient pas », et c'est tout.</li>
<li><b>Si l'explication est bonne, le lien est bon</b>, même si la raison cochée n'est pas la même que la vôtre.</li></ul>
<h3>S'il reste moins de trois liens à trouver</h3><p>La page suivante vous dit lesquels sont ouverts. S'il y en a deux ou un, annoncez-le : « Pour l'instant il n'y en a pas plus, je les prends comme ça. »</p>{pied(2)}''', "meneur"))
    debut = ouverts(set())
    rows = "".join(f'''<tr><td class="h" style="font-size:13pt"><span class="case" style="width:4.4mm;height:4.4mm"></span>{n}</td><td><span class="k">{l["a"]}</span> + <span class="k">{l["b"][0]}</span>{f'<br><span class="gris">ou {", ".join(l["b"][1:])}</span>' if len(l["b"]) > 1 else ""}</td><td>{l["raison"]}</td><td>{l["dire"]}</td><td class="h">{l["donne"]}{"".join("<br>+ " + ("régie" if d == "regie" else d) for d in PIECES[l["donne"]]["donne"])}</td><td>{"départ" if n in debut else "après " + next(m["donne"] for m in A["liens"] if n in ouverts({m["n"]}) and n not in debut)}</td></tr>''' for n, l in liens.items())
    f.append(page(f'''<h1>Les neuf liens</h1><p style="margin:2mm 0 4mm">Cochez ceux qui sont validés. La première pièce est toujours la même, la deuxième peut changer.</p>
<table><tr><th style="width:15mm">Lien</th><th style="width:30mm">Pièces</th><th style="width:14mm">Raison</th><th>Ce qu'il faut entendre</th><th style="width:18mm">Donne</th><th style="width:23mm">Ouvert</th></tr>{rows}</table>
<div class="encart" style="font-size:10.4pt"><p><b>Trios refusés</b> &nbsp; <span class="case"></span> gratuit &nbsp; <span class="case"></span> −1 &nbsp; <span class="case"></span> −1 &nbsp; <span class="case"></span> −1 &nbsp; <span class="case"></span> −1 &nbsp;&nbsp;&nbsp; <b>Gorgées</b> &nbsp; <span class="case"></span> −1 &nbsp; <span class="case"></span> −1 &nbsp; <span class="case"></span> −1</p></div>
<p>Pour lire la colonne « Ouvert » : un lien marqué « départ » peut être trouvé tout de suite. Un lien marqué « après X3 » attend que la carte X3 soit donnée.</p>{pied(3)}''', "meneur"))
    f.append(page(f'''<h1>Le café</h1><p style="margin:2mm 0 4mm">Choisissez un lien ouvert, celui dont ils sont le plus près, et lisez la piste 1. S'ils reboivent sur le même lien, la 2, puis la 3. Café vide : « Il est froid. Comme vous. »</p>
<table><tr><th style="width:10mm">Lien</th><th>Piste 1</th><th>Piste 2</th><th>Piste 3</th></tr>{"".join(f'<tr><td class="h" style="font-size:13pt">{n}</td>{"".join(f"<td>{i}</td>" for i in l["indices"])}</tr>' for n, l in liens.items())}</table>
<h2 style="margin-top:8mm">S'ils sont perdus</h2><ul class="puces"><li>« Vous avez fouillé partout ? » La loge et le vestiaire sont souvent oubliés.</li><li>« Remplissez la soirée minute par minute. » C'est souvent là que tout s'éclaire.</li><li>Après quarante-cinq minutes, offrez une piste 2, sans faire payer.</li></ul>{pied(4)}''', "meneur"))
    joue = lambda q: (lambda p: f'''<div class="joue">{portrait(q, "30 40 240 303")}<div><h3>{p["nom"]}{", l'assassin" if q == v["coupable"] else ""}</h3><p><b>Voix.</b> {p["jeu"]["voix"]}</p><p><b>Veut.</b> {p["jeu"]["veut"]}</p><p><b>Cache.</b> {p["jeu"]["cache"]}</p><div class="qr">{"".join(f"<p><i>{a}</i> {f'« {r} »'}</p>" for a, r in p["jeu"]["questions"])}</div></div></div>''')(PERSOS[q])
    f.append(page(f'<h1>Jouer les suspects</h1><p style="margin:2mm 0 5mm">Donnez d\'abord leurs cartes. Ensuite, improvisez avec ceci.</p>{joue("sam")}{joue("clara")}{pied(5)}', "meneur"))
    f.append(page(f'''{joue("victor")}{joue("miles")}<div class="encart rouge"><p><b>Miles est votre meilleur rôle.</b> Il aide, il est poli, il corrige les notes. Ne le rendez pas louche : plus il est gentil, meilleure est la fin.</p></div>{pied(6)}''', "meneur"))
    f.append(page(f'''<h1>La vérité</h1><p style="margin:3mm 0 4mm;font-size:12pt">{v["resume"]}</p><table>{"".join(f'<tr><td class="h" style="width:44mm">{h}</td><td>{t}</td></tr>' for h, t in v["chronologie"])}</table>{pied(7)}''', "meneur"))
    f.append(page(f'''<h1>La fin</h1><h2 style="margin-top:5mm">Le rapport, sur 12</h2><table>{"".join(f'<tr><td style="width:32mm"><b>{a}</b></td><td>{b}</td><td class="h" style="width:22mm">{n} points</td></tr>' for a, b, n in A["bareme"])}<tr><td><b>Moins</b></td><td>un point par gorgée, un par trio refusé à partir du deuxième</td><td></td></tr></table>
<p style="margin:3mm 0 0">{", ".join(f"<b>{n}{' et plus' if 0 < n < 12 else ''}</b> : {r}" for n, r in A["rangs"])}.</p>
<h2 style="margin-top:7mm">Pourquoi pas un autre</h2><table>{"".join(f'<tr><td style="width:32mm"><b>{a}</b></td><td>{b}</td></tr>' for a, b in v["pourquoi_pas"])}</table>
<div class="encart" style="margin-top:7mm"><h3 style="margin-top:0">S'ils ont trouvé, lisez lentement</h3>{"".join(f"<p>{t}</p>" for t in v["epilogue"])}</div>
<div class="encart"><h3 style="margin-top:0">S'ils ont accusé quelqu'un d'autre</h3><p>{v["rate"]}</p><p class="gris">Puis racontez-leur la vérité, page 7.</p></div>{pied(8)}''', "meneur"))
    questions = [("À quel moment a-t-il soupçonné Miles, et à cause de quoi ?", 2), ("Le premier lien trouvé, le dernier ?", 1), ("Où a-t-il bloqué, combien de temps ?", 2), ("Une carte qui n'a servi à rien, ou qui a induit en erreur ?", 2),
                 ("Une réplique qui a fait rire, ou qui a fait froid ?", 1), ("A-t-il essayé de relier tout avec tout ?", 1), ("Que changer avant d'écrire la première ligne de code ?", 3)]
    f.append(page(f'''<h1>Fiche de test</h1><p style="margin:2mm 0 4mm">À remplir juste après la partie, pendant que c'est frais. C'est elle qui dit si l'affaire mérite d'être codée.</p>
<div class="deux" style="grid-template-columns:2fr 1fr 1fr"><div><p>Joueur</p><div class="ligne" style="height:8mm"></div></div><div><p>Date</p><div class="ligne" style="height:8mm"></div></div><div><p>Durée</p><div class="ligne" style="height:8mm"></div></div></div>
{"".join(f'<h3 style="font-size:11.6pt">{t}</h3>{lignes(n, 9)}' for t, n in questions)}
<h3 style="font-size:11.6pt">Il rejouerait une deuxième affaire ?</h3><p>{"&nbsp;&nbsp;&nbsp;".join(f'<span class="case"></span>{x}' for x in ("non", "peut-être", "oui", "ce soir"))}</p>{pied(9)}''', "meneur"))
    return f


# -------------------------------------------------------- la fiche md
def fiche_md():
    v = A["verite"]
    l = ["<!-- Fabrique par atelier/fabriquer.py depuis affaire/la-derniere-note.json : ne pas modifier a la main. -->", "",
         f"# Affaire 1 : {A['titre']}", "", "> **Attention, tout est dedans** : le coupable, le comment, le pourquoi.", "",
         f"{A['date']}, club {A['club']}.", "", "## La vérité", "", v["resume"], "", "| Quand | Quoi |", "|---|---|"]
    l += [f"| {a} | {b} |" for a, b in v["chronologie"]]
    l += ["", "## Les personnages", "", "| Qui | Âge | Métier | Ce qu'il cache | Son rouge |", "|---|---|---|---|---|"]
    l += [f"| **{p['nom']}** | {p['age']} | {p['metier']} | {p['jeu']['cache'] if 'jeu' in p else 'Il est mort.'} | {p['signe']} |" for p in A["personnages"]]
    l += ["", "## Les lieux", "", "| Lieu | Ce qu'on y trouve |", "|---|---|"]
    l += [f"| **{x['nom']}**{' (fermée au départ)' if x.get('ferme') else ''} | {', '.join(f'{c} {nom(c)}' for c in x['contient'])} |" for x in A["lieux"]]
    l += ["", "## Les neuf liens", "", "| Lien | Pièces | Raison | Ce que ça prouve | Donne |", "|---|---|---|---|---|"]
    l += [f"| {x['n']} | {x['a']} + {' ou '.join(x['b'])} | {x['raison']} | {x['dire']} | {x['donne']} |" for x in A["liens"]]
    for titre, cle in (("Les indices", "indices"), ("Les déclarations", "temoignages"), ("Les confrontations", "confrontations")):
        l += ["", f"## {titre}", ""] + [f"- **{x['id']}, {nom(x['id'])}.** {x['texte']}" for x in A[cle]]
    l += ["", "## Les documents", ""] + [f"- **{x['id']}, {x['nom']}.** {'Donné au départ.' if x['ou'] == 'depart' else 'Avec la carte ' + x['ou'] + '.' if x['ou'].startswith('X') else 'Dans ' + NOM_LIEU[x['ou']] + '.'}" for x in A["documents"]]
    l += ["", "## Pourquoi un seul coupable", "", "Le faux solo demande une main toutes les quatre minutes, de 22 h 55 à 23 h 20.", ""] + [f"- **{a}** : {b}" for a, b in v["pourquoi_pas"]]
    return "\n".join(l) + "\n"


def main(choix):
    from playwright.sync_api import sync_playwright
    kit = {"0-chara-design": lambda: planche(PERSOS), "1-MENEUR-ne-pas-lire-si-on-joue": meneur, "2-enqueteurs": enqueteurs, "3-fiches-personnages": fiches, "4-documents": tous, "5-cartes": cartes}
    (RACINE / "docs").mkdir(exist_ok=True)
    (RACINE / "docs" / "2-affaire-1.md").write_text(fiche_md(), encoding="utf-8")
    sortie = RACINE / "imprimer"
    sortie.mkdir(exist_ok=True)
    with sync_playwright() as p:
        nav = p.chromium.launch(channel="chromium")
        for nom_pdf, f in kit.items():
            if choix and not any(c in nom_pdf for c in choix):
                continue
            pages = f()
            paysage = "paysage" in pages[0]
            html = ICI / f"_{nom_pdf}.html"
            html.write_text(f'<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><title>Dossier 34, {nom_pdf[2:]}</title><link rel="stylesheet" href="style.css"><style>@page{{size:{"297mm 210mm" if paysage else "210mm 297mm"};margin:0}}.sans-marge{{padding:0}}</style><body>{"".join(pages)}</body></html>', encoding="utf-8")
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
