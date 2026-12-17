"""La planche de chara design : les six personnages retenus, d'un coup d'oeil. Sans indice sur le coupable."""
from documents import page
from visages import cadre, visage

# Ce qu'on dit d'eux, leur rouge, et ce que fait leur quatrieme humeur. Les memes mots que la maquette.
QUI = {
    "inspecteur": ("The Inspector", "That's you.", "Round glasses, unshaven, he slept in his coat. The cigarette never leaves his lip, even when he talks. When he catches a lie, both lenses light up.", "the ember of his cigarette", "catches a lie"),
    "arthur": ("Arthur Vance", "38, saxophone player. The victim.", "The star of the Black Velvet. White jacket, thin moustache, already tired of being handsome. You only meet him in photos, and in other people's memories.", "a scarf, even in summer", "plays"),
    "clara": ("Clara Bell", "31, singer.", "She still shines, but the city has worn her down: heavy lids, shadows under the makeup, a loose curl. She doesn't really smile anymore. When a question bothers her, she looks away.", "her pearls, which she never takes off", "looks away"),
    "victor": ("Victor Moretti", "54, club owner.", "Fur collar, tie pin, gold tooth. The city wears everybody down except him, so he smiles. Watch him most when he laughs.", "a cigar, always the same one", "laughs"),
    "miles": ("Miles K.", "35, pianist and tuner.", "A jacket too big for him, a tuning fork in his pocket, a soft voice. In the club's photo he's on the left, a little blurred.", "a pencil behind his ear", "listens"),
    "sam": ("Sam", "61, bartender.", "He was here before the bar was. He wipes the same glass all night and has seen everybody come and go. When he looks up from the glass, the question matters.", "a bow tie, tied by hand", "looks up"),
}


def planche(_persos=None):
    colonnes = ""
    for q, (nom, role, texte, rouge, quatre) in QUI.items():
        humeurs = "".join(f'<div>{visage(q, e, cadre(q, 540, 9.6 / 11.6, -70))}<span>{e}</span></div>' for e in "abcd")
        colonnes += f'''<div class="col"><div class="grand">{visage(q)}</div><h2>{nom}</h2><p class="m">{role}</p><p class="i">{texte}</p>
<p class="r"><b>Red</b> {rouge}. <b>d</b> {quatre}.</p><div class="humeurs">{humeurs}</div><div class="pied-perso">{visage(q, fond="", entier=True, vue="100 0 800 1500", ajuste="meet")}</div></div>'''
    return [page(f'''<div class="tete"><h1>Characters</h1><p>Black ink, white paper, and <b>one red each</b>. Behind them, the city: dark, crooked, always raining. It shows on their faces, and only Victor smiles.
Four moods: <b>a</b> calm, <b>b</b> eyes closed, <b>c</b> talking, <b>d</b> their own tell. A grey city for the Inspector and the victim, a red one for the four suspects.</p></div><div class="cols">{colonnes}</div>''', "paysage chara")]
