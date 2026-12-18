# Case 39

Un jeu d'enquête en film noir. New York n'est pas loin, on est en 1934, il pleut, et cent vingt personnes ont entendu jouer un mort.

**Où on en est, le 18 décembre 2026 :** les trois affaires se jouent en entier à l'écran, de la lettre du capitaine au rapport final, en six langues (anglais, français, espagnol, allemand, italien, portugais du Brésil), sur ordinateur et sur téléphone. Finir une affaire ouvre la suivante. Seuls les tests automatiques les ont finies pour l'instant : il manque de vrais joueurs. Le jeu n'est pas en ligne.

**Le style est choisi, et les six personnages sont validés.** [style/index.html](style/index.html) est une maquette qui se joue : le bureau en écran d'accueil et de pause, la ruelle, un dialogue, la carte du club, les réglages. Les cartes et les fiches à imprimer ont les mêmes visages que la maquette.

![La salle du club : on y marche, on parle à Sam, Clara et Miles, et on ramasse les indices un par un](jeu/e2e/images/salle.png)

| | |
|---|---|
| ![Le bureau de l'inspecteur](jeu/e2e/images/bureau.png) | ![Le tableau en liège et ses fils rouges](jeu/e2e/images/tableau.png) |
| ![Le club vu de haut, sous la pluie](jeu/e2e/images/club.png) | ![Deux documents comparés côte à côte](jeu/e2e/images/comparaison.png) |
| ![Une pièce trouvée, sa photo et son papier](jeu/e2e/images/trouvaille.png) | ![Face à un suspect](jeu/e2e/images/dialogue.png) |
| ![L'affaire 2, un dépôt de taxis sous la neige](jeu/e2e/images/taxis.png) | ![L'affaire 3, un appartement où l'on passe d'une pièce à l'autre](jeu/e2e/images/appartement.png) |

Ces captures sont celles que la CI compare à chaque changement : elles sont toujours à jour.

## Jouer

```sh
cd jeu
npm install
npm run dev       # puis ouvre http://localhost:3000
```

Il faut Node 24. Le jeu suit la langue du navigateur parmi ses six langues, et la langue se change dans les réglages. La partie se garde toute seule dans le navigateur.

Pour le lancer avec Docker, comme en production : [l'infra](docs/7-infra.md).

## Jouer sur papier

Les PDF ne sont pas dans le dépôt. Ils sont joints à chaque [version](https://github.com/CodeByHaamza/case-39/releases), et `make fabriquer` les refait dans `imprimer/`, en A4.

| Fichier | Feuilles | Pour qui |
|---|---|---|
| `0-characters.pdf` | 1 | personne en partie : la planche des six personnages (existe aussi en image) |
| `1-GAME-MASTER-do-not-read-if-you-play.pdf` | 9 | le meneur, et lui seul : **il y a le coupable dedans** |
| `2-investigators.pdf` | 5 | les joueurs : la lettre, les règles, le carnet de liens, le rapport |
| `3-character-sheets.pdf` | 5 | les joueurs |
| `4-documents.pdf` | 9 | le meneur, qui les donne au bon moment |
| `5-cards.pdf` | 5 recto verso | le meneur, qui les donne au bon moment |

- Imprimer en **taille réelle** (100 %), pas « ajuster à la page ».
- Les cartes en **recto verso**, en couleur, sur du papier épais si possible. Les visages ont la ville en fond : ça prend de l'encre rouge. Le dos est le même dans les deux sens : impossible de se tromper de bord.
- Découper sur les traits, dans les marges.
- Ensuite, le livret du meneur explique tout, page 2. Compter dix minutes de préparation et une heure de jeu.

## Qui peut lire quoi

Si tu veux faire jouer quelqu'un, ne lui montre pas ce dossier. La solution est dans le livret du meneur, dans `docs/` et dans `affaire/`.

## Voir la maquette

Ouvrir [style/index.html](style/index.html) dans un navigateur. Le bouton « Copier mon avis » donne un texte à coller dans la conversation.

Les personnages sont dessinés en code dans [style/sources/encre/](style/sources/encre/) : un fichier par visage (`insp.py`, `arthur.py`, `clara.py`, `victor.py`, `miles.py`, `sam.py`), `corps.py` pour les corps entiers, `inspecteur.py` pour les pas de l'inspecteur dans le jeu, `gens.py` pour les suspects dans leurs lieux, `ville.py` pour la ville derrière eux. Les visages des petits sprites sont posés pixel par pixel dans `pixels.py`.

```sh
pip install playwright pillow numpy
python style/sources/encre/export.py           # refait toutes les images des personnages
python style/sources/encre/export.py sprites   # seulement les petits en pixels
python style/sources/encre/inspecteur.py       # les pas de l'inspecteur, pour le jeu
python style/sources/encre/gens.py             # les suspects debout dans leurs lieux, pour le jeu
python style/sources/lieux.py                  # la salle, la loge, le bureau et la régie, rendus en 3D puis mis en pixels
python style/sources/table.py                  # la table sous la lampe, où se posent les fenêtres
```

Les décors viennent des autres fichiers de [style/sources/](style/sources/). La première page, avec les six styles proposés, est dans l'historique git (`d931b58`).

## Le code

Le jeu est dans [jeu/](jeu/) : Next.js et TypeScript.

| Dossier | Ce qu'il y a dedans |
|---|---|
| [affaire/](affaire/) | l'affaire, un fichier JSON par langue |
| [atelier/](atelier/) | le vérificateur, les joueurs imaginaires, et ce qui fabrique le kit papier et les documents |
| [jeu/src/moteur/](jeu/src/moteur/) | les règles, sans écran |
| [jeu/src/serveur/](jeu/src/serveur/) | ce qui lit l'affaire et signe les parties |
| [jeu/src/ecran/](jeu/src/ecran/) | tout ce qu'on voit |

```sh
make install      # une fois : les dépendances, le navigateur des tests, le contrôle avant commit
make check        # tout ce que vérifie la CI, avant de pousser
make images       # les écrans ont-ils bougé ? (il faut Docker)
make graphe       # l'affaire dans Neo4j, qui cherche les contradictions (il faut Docker)
make              # la liste des commandes
```


## Les documents

1. [Le concept](docs/1-concept.md) : ce que c'est, à quoi ça ressemble, comment on y joue.
2. [L'affaire 1](docs/2-affaire-1.md), [l'affaire 2](docs/8-affaire-2.md) et [l'affaire 3](docs/9-affaire-3.md) : toute l'enquête, avec la solution.
3. [La technique](docs/3-technique.md) : comment le jeu est fait, ce qu'il ne faut pas rater, et le graphe Neo4j.
4. [La feuille de route](docs/4-feuille-de-route.md) : quoi faire, dans quel ordre, et quand.
5. [Les idées](docs/5-idees.md) : ce qui est pris, ce qui attend ta décision, ce qui est écarté.
6. [Les maîtres](docs/6-les-maitres.md) : ce que Christie, Chandler, Hitchcock ou Obra Dinn apprennent à l'affaire, avec les sources.
7. [L'infra](docs/7-infra.md) : lancer, configurer, tester, publier l'image.
8. [Le GDD d'origine](docs/original/GDD-fil-rouge.md), sans une virgule changée.

## Modifier l'affaire

Tout part d'un seul fichier, [affaire/the-last-note.json](affaire/the-last-note.json). Les cartes, les livrets et la fiche de l'affaire en sont tirés. La version française d'origine est gardée dans [affaire/fr/](affaire/fr/la-derniere-note.json) : le jeu lit les deux et le vérificateur contrôle les deux, mais seule l'anglaise sert à imprimer.

Dans la traduction, le club s'appelle **The Black Velvet** (l'enseigne « VELVET » de la ruelle), le journal **The Beacon**, le commissaire Hale devient **Captain Hale**, les heures sont sur douze (10:55, 11:20) et les dollars restent des dollars.

```sh
pip install playwright && playwright install chromium   # une seule fois
python atelier/verifier.py     # l'affaire se résout-elle encore ?
python atelier/fabriquer.py    # refait les PDF et docs/2-affaire-1.md
python atelier/fabriquer.py cards   # seulement les cartes
python atelier/documents_jeu.py     # refait les images des documents pour l'écran
python atelier/tampon.py            # le tampon CLOSED du dossier, une fois l'affaire finie
python atelier/simuler.py           # des milliers de parties imaginaires, pour comparer deux règles
python atelier/jouer.py trousse ../essai   # de quoi jouer en texte, sans voir le dépôt : pour un testeur à l'aveugle
cd jeu && npm test               # le jeu suit-il toujours l'affaire ?
```

Le journal, la caisse et les lettres ont leur texte dans [atelier/documents.py](atelier/documents.py), et en français dans [atelier/documents_fr.py](atelier/documents_fr.py). Les quatre autres langues traduisent les pages anglaises avec [atelier/langues/](atelier/langues/). Les lieux, les indices, le plan et la photo sont dans `decors.py`. Les visages viennent de la maquette, par [atelier/visages.py](atelier/visages.py) : ce sont les mêmes dessins, en vectoriel, donc nets à l'impression.

Les polices sont libres (SIL Open Font License, et Apache pour Special Elite et Homemade Apple), elles viennent de Google Fonts. Anton sert aux noms en lettres découpées, comme dans les dialogues de la maquette.
