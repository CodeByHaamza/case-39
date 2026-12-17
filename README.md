# Case 39

Un jeu d'enquête en film noir. New York n'est pas loin, on est en 1934, il pleut, et cent vingt personnes ont entendu jouer un mort.

**Où on en est, le 17 décembre 2026 :** l'affaire 1 est écrite et s'imprime. Elle se joue sur une table, avant d'écrire une ligne de code. Le jeu s'appelle maintenant **Case 39** (avant : « Dossier 34 ») et il sera **en anglais**, pour que tout le monde puisse y jouer.

**Le style est choisi.** [style/index.html](style/index.html) est une maquette qui se joue : le bureau en écran d'accueil et de pause, la ruelle, un dialogue, la carte du club, les réglages. Les six personnages sont dessinés, et les quatre suspects répondent déjà à quelques questions d'essai. **Ce qui attend un avis :** Arthur, Victor, Miles et Sam.

## Jouer ce soir

Tout est dans [imprimer/](imprimer/), en A4.

| Fichier | Feuilles | Pour qui |
|---|---|---|
| [0-chara-design.pdf](imprimer/0-chara-design.pdf) | 1 | toi, pour valider les personnages (existe aussi en image) |
| [1-MENEUR-ne-pas-lire-si-on-joue.pdf](imprimer/1-MENEUR-ne-pas-lire-si-on-joue.pdf) | 9 | le meneur, et lui seul : **il y a le coupable dedans** |
| [2-enqueteurs.pdf](imprimer/2-enqueteurs.pdf) | 5 | les joueurs : la lettre, les règles, le carnet de liens, le rapport |
| [3-fiches-personnages.pdf](imprimer/3-fiches-personnages.pdf) | 5 | les joueurs |
| [4-documents.pdf](imprimer/4-documents.pdf) | 9 | le meneur, qui les donne au bon moment |
| [5-cartes.pdf](imprimer/5-cartes.pdf) | 5 recto verso | le meneur, qui les donne au bon moment |

- Imprimer en **taille réelle** (100 %), pas « ajuster à la page ».
- Les cartes en **recto verso**, sur du papier épais si possible. Le dos est le même dans les deux sens : impossible de se tromper de bord.
- Découper sur les traits, dans les marges.
- Ensuite, le livret du meneur explique tout, page 2. Compter dix minutes de préparation et une heure de jeu.

## Qui peut lire quoi

Si tu veux faire jouer quelqu'un, ne lui montre pas ce dossier. La solution est dans le livret du meneur, dans `docs/` et dans `affaire/`.

## Voir la maquette

Ouvrir [style/index.html](style/index.html) dans un navigateur. Le bouton « Copier mon avis » donne un texte à coller dans la conversation.

Les personnages sont dessinés en code dans [style/sources/encre/](style/sources/encre/) : un fichier par visage (`insp.py`, `arthur.py`, `clara.py`, `victor.py`, `miles.py`, `sam.py`), `corps.py` pour les corps entiers, `ville.py` pour la ville derrière eux. Les visages des petits sprites sont posés pixel par pixel dans `pixels.py`.

```sh
pip install playwright pillow numpy
python style/sources/encre/export.py           # refait toutes les images des personnages
python style/sources/encre/export.py sprites   # seulement les petits en pixels
```

Les décors viennent des autres fichiers de [style/sources/](style/sources/). La première page, avec les six styles proposés, est dans l'historique git (`d931b58`).

## Les documents

1. [Le concept](docs/1-concept.md) : ce que c'est, à quoi ça ressemble, comment on y joue.
2. [L'affaire 1](docs/2-affaire-1.md) : toute l'enquête, avec la solution.
3. [La technique](docs/3-technique.md) : Neo4j, l'API, ce qu'il ne faut pas rater.
4. [La feuille de route](docs/4-feuille-de-route.md) : quoi faire, dans quel ordre, et quand.
5. [Les idées](docs/5-idees.md) : ce qui est pris, ce qui attend ta décision, ce qui est écarté.
6. [Le GDD d'origine](docs/original/GDD-fil-rouge.md), sans une virgule changée.

## Modifier l'affaire

Tout part d'un seul fichier, [affaire/la-derniere-note.json](affaire/la-derniere-note.json). Les cartes, les livrets et la fiche de l'affaire en sont tirés.

```sh
pip install playwright && playwright install chromium   # une seule fois
python atelier/verifier.py     # l'affaire se résout-elle encore ?
python atelier/fabriquer.py    # refait les PDF et docs/2-affaire-1.md
python atelier/fabriquer.py 5  # seulement les cartes
```

Quelques documents ont leur texte dans [atelier/documents.py](atelier/documents.py) : le journal, la caisse, les lettres. Les dessins sont dans `portraits.py` et `decors.py`.

Les polices sont libres (SIL Open Font License, et Apache pour Special Elite et Homemade Apple), elles viennent de Google Fonts.
