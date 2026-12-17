# Case 39

Un jeu d'enquête en film noir. New York n'est pas loin, on est en 1934, il pleut, et cent vingt personnes ont entendu jouer un mort.

**Où on en est, le 17 décembre 2026 :** l'affaire 1 est écrite, traduite en anglais, et s'imprime. Le test sur table est abandonné : elle sera testée à l'écran, avec le prototype de l'étape 1. Le jeu s'appelle **Case 39** (avant : « Dossier 34 ») et il est **en anglais**, pour que tout le monde puisse y jouer. Les documents pour toi restent en français.

**Le moteur du jeu est écrit** (étape 1, lot 1) : les règles, sans écran, en anglais et en français. Voir [Le jeu](#le-jeu).

**Le style est choisi, et les six personnages sont validés.** [style/index.html](style/index.html) est une maquette qui se joue : le bureau en écran d'accueil et de pause, la ruelle, un dialogue, la carte du club, les réglages. Les cartes et les fiches à imprimer ont les mêmes visages que la maquette.

## Jouer ce soir

Tout est dans [imprimer/](imprimer/), en A4.

| Fichier | Feuilles | Pour qui |
|---|---|---|
| [0-characters.pdf](imprimer/0-characters.pdf) | 1 | personne en partie : la planche des six personnages (existe aussi en image) |
| [1-GAME-MASTER-do-not-read-if-you-play.pdf](imprimer/1-GAME-MASTER-do-not-read-if-you-play.pdf) | 9 | le meneur, et lui seul : **il y a le coupable dedans** |
| [2-investigators.pdf](imprimer/2-investigators.pdf) | 5 | les joueurs : la lettre, les règles, le carnet de liens, le rapport |
| [3-character-sheets.pdf](imprimer/3-character-sheets.pdf) | 5 | les joueurs |
| [4-documents.pdf](imprimer/4-documents.pdf) | 9 | le meneur, qui les donne au bon moment |
| [5-cards.pdf](imprimer/5-cards.pdf) | 5 recto verso | le meneur, qui les donne au bon moment |

- Imprimer en **taille réelle** (100 %), pas « ajuster à la page ».
- Les cartes en **recto verso**, en couleur, sur du papier épais si possible. Les visages ont la ville en fond : ça prend de l'encre rouge. Le dos est le même dans les deux sens : impossible de se tromper de bord.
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

## Le jeu

Le code est dans [jeu/](jeu/) : Next.js et TypeScript. Pour l'instant, il n'y a que le moteur, dans [jeu/src/moteur/](jeu/src/moteur/) : fouiller, interroger, proposer trois fils, boire son café, et ce que le navigateur a le droit de voir. L'écran vient au lot 2.

```sh
cd jeu
npm install
npm test          # les règles, comparées à verifier.py, en anglais et en français
npm run dev       # une page d'accueil, sur http://localhost:3000
```

Les tests ont besoin de Python : ils lancent [atelier/etats.py](atelier/etats.py) pour vérifier que le moteur et le vérificateur disent la même chose, dans toutes les parties possibles. La CI ([.github/workflows/ci.yml](.github/workflows/ci.yml)) fait la même chose, plus le lint et le build. Elle tournera dès que le dépôt sera sur GitHub.

## Les documents

1. [Le concept](docs/1-concept.md) : ce que c'est, à quoi ça ressemble, comment on y joue.
2. [L'affaire 1](docs/2-affaire-1.md) : toute l'enquête, avec la solution.
3. [La technique](docs/3-technique.md) : Neo4j, l'API, ce qu'il ne faut pas rater.
4. [La feuille de route](docs/4-feuille-de-route.md) : quoi faire, dans quel ordre, et quand.
5. [Les idées](docs/5-idees.md) : ce qui est pris, ce qui attend ta décision, ce qui est écarté.
6. [Les maîtres](docs/6-les-maitres.md) : ce que Christie, Chandler, Hitchcock ou Obra Dinn apprennent à l'affaire, avec les sources.
7. [Le GDD d'origine](docs/original/GDD-fil-rouge.md), sans une virgule changée.

## Modifier l'affaire

Tout part d'un seul fichier, [affaire/the-last-note.json](affaire/the-last-note.json). Les cartes, les livrets et la fiche de l'affaire en sont tirés. La version française d'origine est gardée dans [affaire/fr/](affaire/fr/la-derniere-note.json) : le vérificateur contrôle les deux, mais seule l'anglaise sert à imprimer.

Dans la traduction, le club s'appelle **The Black Velvet** (l'enseigne « VELVET » de la ruelle), le journal **The Beacon**, le commissaire Hale devient **Captain Hale**, les heures sont sur douze (10:55, 11:20) et les dollars restent des dollars.

```sh
pip install playwright && playwright install chromium   # une seule fois
python atelier/verifier.py     # l'affaire se résout-elle encore ?
python atelier/fabriquer.py    # refait les PDF et docs/2-affaire-1.md
python atelier/fabriquer.py cards   # seulement les cartes
cd jeu && npm test               # le jeu suit-il toujours l'affaire ?
```

Quelques documents ont leur texte dans [atelier/documents.py](atelier/documents.py) : le journal, la caisse, les lettres. Les lieux, les indices, le plan et la photo sont dans `decors.py`. Les visages viennent de la maquette, par [atelier/visages.py](atelier/visages.py) : ce sont les mêmes dessins, en vectoriel, donc nets à l'impression.

Les polices sont libres (SIL Open Font License, et Apache pour Special Elite et Homemade Apple), elles viennent de Google Fonts. Anton sert aux noms en lettres découpées, comme dans les dialogues de la maquette.
