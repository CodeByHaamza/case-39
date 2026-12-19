# La technique

Comment le jeu est fait, et pourquoi. Pour le lancer, le configurer ou le publier : [l'infra](7-infra.md).

## L'ensemble

| Morceau | Choix | Pourquoi |
|---|---|---|
| L'affaire | un fichier JSON par langue, dans `affaire/` | l'affaire 2 ne doit demander aucun code |
| Les règles | TypeScript pur, dans `jeu/src/moteur/` | pas d'écran ni de réseau dedans : tout se teste en quelques secondes |
| Le serveur | cinq routes Next.js, dans `jeu/src/serveur/` et `jeu/src/app/api/` | lui seul lit l'affaire, donc la solution |
| L'écran | React et `@xyflow/react`, dans `jeu/src/ecran/` | le tableau en liège est un graphe à l'écran |
| La partie | une sauvegarde signée, gardée par le navigateur | pas de base de données, pas de compte |
| Le son | Web Audio API | la pluie et les bruits sont calculés ; seule la musique est un fichier, composé pour le jeu |
| Lancer | Docker, `docker compose` et un `Makefile` | `make up`, `make check`, `make reset` |

## Une action, du clic au tableau

1. L'écran envoie `{ langue, sauvegarde, action }` à `/api/partie`. Une action, c'est fouiller, ramasser, interroger, proposer, boire ou accuser.
2. Le serveur vérifie la signature de la sauvegarde, puis **rejoue toutes les actions** depuis le début avec le moteur.
3. Il joue la nouvelle action, signe la nouvelle sauvegarde, et calcule **la vue** : ce que ce joueur a le droit de voir, rien d'autre.
4. L'écran affiche la vue. Il ne sait rien de plus.

| Route | Ce qu'elle fait |
|---|---|
| `POST /api/partie` | ouvre, reprend ou joue une partie |
| `POST /api/document` | rend l'image d'un document, si le joueur le tient |
| `POST /api/lieu` | rend le décor de la régie et ses mots, si la porte est ouverte |
| `POST /api/tiroir` | rend ce qu'il y a dans le tiroir du bureau, si les cinq chiffres sont les bons. Rien à voir avec l'enquête |
| `GET /api/sante` | 200 si l'affaire se lit et si le secret est là, 503 sinon |

## La sauvegarde

```
v1.<les actions, en base64url>.<signature HMAC-SHA256>
```

- Le joueur peut la lire : il n'y a que ses propres gestes. Il ne peut pas la modifier sans le secret du serveur.
- Elle porte **le numéro** de son affaire. Le navigateur range chaque enquête à part (`memoire.ts`) : ouvrir la suivante n'efface pas la précédente. Pour ouvrir l'affaire 2, il envoie la sauvegarde de la première, et le serveur vérifie qu'elle est close. Le film du début se souvient de la fin qu'on a eue (`prologue`, dans l'affaire).
- Elle porte **l'empreinte** de l'affaire (lieux, cartes, liens). Si l'affaire change, le serveur le voit, le dit au joueur et ouvre une partie neuve. Corriger une faute de texte ne casse aucune partie.
- Ce que le joueur **écrit** (ses phrases, son carnet, la grille de la nuit) reste dans son navigateur et ne part jamais au serveur.
- Les réglages en donnent **une copie**, dans un fichier (`copie` et `remettre`, dans `memoire.ts`). Elle se relit dans un autre navigateur, tant que le serveur a le même secret. Elle ne passe jamais par le réseau.

## Ce qu'il ne faut pas rater

1. **Le navigateur ne reçoit jamais ce qui n'est pas trouvé.** Ni carte, ni lien, ni ce que cache un suspect, ni la scène de la fin avant l'accusation. Les fins et le coup de feu suivent la même règle : leurs textes n'arrivent qu'une fois l'accusation, puis le tir, joués. Sinon, F12 donne la solution. Un test cherche ces textes dans la vue de toutes les parties possibles. Un lieu fermé suit la même règle : ni son image ni ses mots ne sont dans le code du navigateur.
2. **Un trio refusé ne dit pas quel fil est faux.** À partir du deuxième refus de suite, il dit combien tiennent.
3. **Une erreur de méthode ne coûte rien.** Trois cas s'expliquent au lieu d'être jugés : un fil qui répète un lien déjà prouvé, deux fils qui prouvent la même chose, et deux cartes d'accord entre elles. Le jeu ne montre du doigt que le premier, qui n'est plus un secret.
4. **Une affaire est un fichier**, séparé du moteur. La première est à la racine de `affaire/`, les autres dans un dossier à leur numéro (`affaire/2/fr.json`). Elle peut changer quelques mots de l'écran (`mots`) : on ne va pas toujours dans un club. Sa carte est dans `jeu/src/ecran/zones.ts`, sa musique et ses images portent son numéro. Après la première, tous ses décors viennent du serveur.
5. **On n'accuse qu'une fois, mais le face-à-face se rejoue.** Après l'accusation, le serveur n'accepte plus que la suite de la confrontation : la dernière jouée remplace celle d'avant, dans la sauvegarde aussi, et le score n'en dépend pas. Le duel n'existe que si l'accusation est juste : un innocent ne dégaine pas.
6. **Rien n'annonce le duel.** Avant qu'il dégaine, l'écran ne parle ni d'arme ni de tir. Un test le vérifie.

## Les fichiers de l'écran

`Enquete.tsx` tient l'ensemble : `useEnquete.ts` sait où l'on en est et ce qu'on peut faire, `Endroits.tsx` montre le bureau, le club ou le tableau, et `Fenetres.tsx` tout ce qui s'ouvre par-dessus. `usePartie.ts` parle au serveur, et `useTableau.ts` garde ce que le joueur range lui-même. Chaque écran a sa feuille de style. Le reste va par écran :

| Écran | Fichiers |
|---|---|
| Avant le titre, et après la dernière affaire | `Studio`, `Generique`, `auteur` |
| L'accueil, la pause et les réglages | `Bureau`, `Cigarettes`, `reglages`, `pluie` |
| Le bureau où l'on marche | `Cabinet`, `Plateau` |
| Les films | `Cinema`, `Camera`, `Ouverture`, `film`, `plans` |
| Le son | `son`, `bruits` |
| Un lieu où l'on marche | `Promenade`, `Loupe`, `useMarche`, `marche`, `vivant`, `dessin`, `ambiance`, `decors` |
| L'enquête, partout | `Barre`, `Annonce`, `Tasse`, `Planche`, `Verdict` |
| Le club | `Club`, `Averse`, `gouttes`, `decors`, `Porte` |
| Le tableau | `Tableau`, `CarteNoeud`, `FilRouge`, `corde`, `Fils`, `Pile` |
| Une carte en grand | `Lecture`, `Piece` |
| Une pièce trouvée | `Trouvaille`, `Fiche`, `Photo` |
| Le face-à-face | `Dialogue`, `Boite`, `Portrait`, `useRepliques`, `replique` |
| Les fenêtres | `Fenetre`, `Lettre`, `Carnet`, `Nuit`, `Cafe`, `ChoixFil`, `Defi`, `Allumettes` |
| Les papiers du joueur | `grille`, `memoire` |
| La fin | `Accusation`, `Rang`, `Finale`, `Duel`, `Poursuite`, `course`, `route`, `CorpsACorps`, `combat`, `arene`, `toile`, `VisageNoeud` |

### L'écran d'enquête

Pas de colonne : on est **dans son bureau**, **au club** ou **devant le tableau**, et chacun prend tout l'écran. On y va à pied : la porte du bureau mène à la carte du club, le liège mène au tableau, et chaque lieu a sa sortie à gauche. Échap recule d'un cran. Le club et le tableau restent chargés, pour ne pas perdre où l'on en était.

- **Celui qu'on ne voit pas est `inert`.** React Flow force ses cartes à rester visibles : cachées par le seul CSS, elles attraperaient les clics destinés au club.
- **Un fil pend, puis se tend.** `corde.ts` calcule sa courbe. Il passe devant les cartes, mais il ne prend pas les clics : la carte du dessous s'ouvre toujours. Seule son étiquette se clique, pour le retirer.
- **Un fil se tire de deux façons :** depuis le tableau, d'une carte à l'autre, ou depuis deux cartes lues côte à côte.
- **La réponse du serveur se voit sur les trois fils à la fois** (`Verdict`) : ils tremblent tous pareil, ou se tendent tous. Aucun ne se distingue, sinon on saurait lequel est faux.
- **La main en bas** montre les cartes trouvées. On la trie par genre, ou on la baisse pour agrandir le tableau.

### Marcher dans un lieu

Un clic au sol, et l'inspecteur y va. Un clic sur un objet, et il va le voir. Un clic sur un suspect, et il va lui parler. Un double clic, et il y est. Au clavier, les flèches le font marcher et Tab passe d'un objet à l'autre.

- **`decors.ts` décrit les lieux**, en pixels de l'image : le sol, les objets, les suspects, où s'arrêter devant chacun. Ils font tous 216 de haut. La salle fait 704 de large, donc elle défile avec l'inspecteur. Un test vérifie que chaque objet de l'affaire est dans le décor, sur le sol, et assez grand pour un doigt.
- **La régie reste sur le serveur.** Son décor est dans `jeu/src/serveur/decors.ts`, ses mots dans l'affaire (`lieux[].decor`), ses images dans `jeu/documents/`. Le navigateur la demande à `/api/lieu` quand le joueur y entre.
- **Le nom d'un objet dit ce qu'on voit, pas ce qu'on y trouve.** Le navigateur reçoit « le sol, sous la table » dès le départ : l'indice, lui, n'a ni nom ni image avant d'être ramassé.
- **Le sol n'a pas de creux**, donc une ligne droite n'en sort jamais : il n'y a pas de chemin à calculer.
- **La profondeur :** au fond, il est plus petit et avance moins vite à l'écran. `marche.ts` fait ce calcul.
- **Ses pieds ne glissent pas :** l'image du pas dépend de la distance parcourue, pas de l'heure. La planche (`jeu/public/img/inspecteur.png`) sort de `python style/sources/encre/inspecteur.py`.
- **Il passe derrière les meubles.** Chaque décor a une deuxième image avec ce qui est devant (le bar, les tables, le bureau). `dessin.ts` range tout du fond vers nous, selon l'endroit où chacun touche le sol.
- **Les suspects suivent tous la même règle :** ils tournent la tête quand il est près, et une bulle dit s'ils ont du nouveau. Rien ne met quelqu'un à part.
- **Un indice ne luit qu'un instant, toutes les six secondes.** La loupe les montre tous : L enfoncée, ou le bouton (un appui long, ou un clic pour la laisser ouverte). Sans les mouvements, les étoiles restent allumées.
- **Un objet est désigné par son rang dans le lieu**, jamais par sa carte : la vue dit « il y a deux choses ici, tu en tiens une », et rien sur l'autre.

### Les films et le son

- **Un film est une suite de plans** (`Cinema`) : une image, une phrase, des bruits, parfois un éclair. Il avance seul, au clic ou au clavier, et se passe. Sans les mouvements, il attend le joueur.
- **`Camera` filme les décors du jeu** au lieu de vidéos : `plans.ts` dit où sont les gens, et d'où à où la caméra glisse. Les quatre décors de la fin sortent de `style/sources/lieux.py`.
- **Une fenêtre est un objet posé sur la table.** `Fenetre` donne la table (ou le liège), le centrage, et les boutons, qui restent en bas de l'écran quand l'objet défile. Chaque objet a sa feuille de style. L'inspecteur écrit avec `--main`, la machine avec `--texte`, et ce qui est imprimé est en `--titre`.
- **Les poses du duel** (`duel.png`) existent pour les quatre suspects, coupable ou non : l'image ne dit rien à qui la trouve.
- **Tous les bruits sont calculés** au premier besoin par `bruits.ts`. Chaque suspect a sa voix, une note par lettre.
- **Une affaire a sa musique** (`Musique`). Le morceau est écrit note par note dans [musique.py](../style/sources/musique.py), qui joue le piano, la contrebasse, le saxophone, la trompette bouchée, la clarinette et même une pendule, et passe le tout sur un vieux disque : il n'y a aucun droit à demander. Il est chargé au premier geste du joueur, se tait pendant les films et baisse pendant un interrogatoire. `python -X utf8 musique.py 1`, depuis `style/sources/`, le refait dans `jeu/public/son/`.
- **Un seul éclair par plan**, et aucun sans les mouvements.

### Le générique

- **Il vient après l'épilogue de la dernière affaire**, et se revoit depuis son rapport. D'un côté un film, de l'autre les noms qui montent. Sans les mouvements, c'est le joueur qui fait défiler.
- **Les notes des trois affaires se relisent au serveur**, chacune avec sa sauvegarde : le navigateur ne les garde pas.
- **Ce qui se passe une fois la salle vide** dépend du tiroir du bureau. Ses mots restent sur le serveur (`apres`, dans `tiroir.ts`).

### D'une affaire à l'autre

- **Un film les relie** (`Transition`). La première phrase dépend de la fin d'avant : le serveur la choisit dans `prologue.selon`, d'après la sauvegarde close qu'on lui montre. Le classeur du bureau rouvre ensuite n'importe quelle affaire, chacune avec sa partie.
- **Chaque affaire finit autrement.** `verite.duel.genre` dit comment (`duel`, `poursuite`, `combat`), et `ISSUES` les fins possibles. L'écran joue la scène, le serveur ne reçoit que l'issue et rend alors la suite.
- **La poursuite** : `course.ts` est la règle, sans une image (trois voies, seize vagues de taxis, trois chocs) ; `route.ts` dessine la rue, ligne par ligne, dans une toile de 216 pixels de haut ; les voitures sont rendues à huit distances par [voitures.py](../style/sources/voitures.py). Sans les mouvements, la rue s'arrête avant chaque taxi et attend un choix. La voiture qu'on suit passe elle aussi entre les taxis : `suivre` choisit sa voie, et un test vérifie qu'elle n'en traverse jamais un. Avant la route, deux plans de film (`verite.duel.course`) : on court, puis on démarre.
- **Le corps à corps** : `combat.ts` est la règle (il arme d'un côté, on part de l'autre, on frappe pendant qu'il est ouvert ; trois coups portés, ou trois reçus), `arene.ts` dessine la scène vue de derrière l'inspecteur, et les planches viennent de [combat.py](../style/sources/encre/combat.py). Sans les mouvements, le temps saute d'un choix au suivant (`prochain`). Les planches montrent qui attaque : elles sont dans `jeu/documents/`, et `/api/document` ne les rend qu'après la bonne accusation.
- **D'une pièce à l'autre** : un objet de décor qui porte `mene` est une porte. Elle mène au lieu d'à côté, ou dit qu'elle est fermée. Le panneau rouge, lui, ramène toujours à la carte.
- **Un lieu qui s'ouvre a son film** (`Porte`) : ses deux phrases, `annonce`, ne partent du serveur qu'une fois la porte ouverte. Le vérificateur les exige pour tout lieu fermé, et pour lui seul.
- **Les empreintes** (`empreintes` dans l'affaire) : passer la poudre se joue dans le navigateur (`poudre.ts`), mais à qui est le pouce, seul le serveur le sait. La trace et les fiches ont le même cadre et la même taille : dans la mallette (`Labo`), la fiche choisie couvre la moitié de la trace, et les lignes se suivent si c'est le bon pouce. Tant qu'il reste une empreinte à relever, la mallette et son compte sont dans la barre, et une `Marque` rouge est sur la carte de l'objet. Un mauvais nom coûte comme un trio refusé. Les pouces sont tracés par [empreintes.py](../atelier/empreintes.py), à partir des noms : toujours les mêmes, et à personne.

Le tableau (React Flow) se charge à part, pendant que le joueur est au bureau : la première page pèse 168 Ko de JavaScript compressé au lieu de 254.

### Les six langues

Anglais, français, espagnol, allemand, italien et portugais du Brésil. La liste est dans `jeu/src/moteur/langues.ts`.

| Quoi | Où |
|---|---|
| Les mots de l'écran | `jeu/src/ecran/textes/`, un fichier par langue, avec les mêmes clés que l'anglais : le compilateur le vérifie |
| L'affaire | `affaire/`, un fichier JSON par langue |
| Les documents en image | `atelier/langues/`, pour les quatre langues traduites des pages anglaises. `python atelier/documents_jeu.py de` refait une seule langue |

- **Une partie ne dépend pas de sa langue** : on en change en plein milieu sans rien perdre.
- **Rien ne reste en anglais sans qu'on le veuille** : `traduction.test.ts` compare chaque texte à l'original, et `documents_trad.py` s'arrête s'il manque une phrase.
- **Les mots longs tiennent** : `langues.spec.ts` ouvre les fenêtres sur un téléphone de 360 px dans les six langues.
- **Pour une septième langue** : l'ajouter à `langues.ts`, puis suivre ce que le compilateur, `verifier.py` et les tests réclament.

## Les tests

| Quoi | Où | Ce que ça garantit |
|---|---|---|
| L'affaire | `atelier/verifier.py` | elle se résout dans tous les ordres, avec un seul coupable, dans les six langues |
| Les règles | `jeu/tests/` | le moteur et le vérificateur disent la même chose, dans toutes les parties possibles |
| Les fuites | `jeu/tests/vue.test.ts`, `secrets.ts` | rien de pas trouvé ne sort du serveur |
| Les joueurs | `atelier/simuler.py` | une règle du tableau n'est pas plus dure qu'on ne le croit (voir plus bas) |
| L'allure | `jeu/e2e/images/` | trente-trois écrans n'ont pas bougé sans qu'on le veuille |
| L'accessibilité | `jeu/e2e/accessible.spec.ts` | axe relit les écrans principaux : noms, titres, contrastes, clavier |
| Le jeu entier | `jeu/e2e/` | une vraie partie, dans un vrai navigateur, à la souris, au clavier et au doigt |

C'est la meilleure chose à raconter en entretien : **une affaire qui ne se résout pas ne part pas en ligne.**

### Les joueurs automatiques

`atelier/jouer.py` joue une partie en texte, par la même API que le navigateur. Le 18 décembre 2026, cinq joueurs automatiques ont joué ainsi à l'aveugle, sans voir le dépôt. Leurs trios sont dans `atelier/essais.json`.

Ils ont tous trouvé le coupable, et tous buté au même endroit : 33 trios refusés, alors que 119 de leurs 122 fils se défendaient. Un lien peut donc accepter d'autres paires (`aussi` dans l'affaire), et le jeu connaît les cartes qui se confirment (`accords`). Rejoués avec ces règles, les 33 refus donnent 1 trio accepté, 31 explications gratuites et 1 refus.

`atelier/simuler.py` fait jouer des milliers de joueurs imaginaires, réglés sur ces cinq-là, et compare les règles :

| Règle | Refus par partie | Tout trouvé | Trois refus de suite |
|---|---|---|---|
| Avant | 7,0 | 17 % | 96 % |
| Avec les autres paires | 5,2 | 48 % | 76 % |
| Et les explications gratuites | 1,4 | 88 % | 22 % |

Dire combien de fils tiennent n'y change presque rien pour un joueur attentif. Pour un joueur brouillon (`--brume 0.9`), 69 % trouvent tout, contre 63 %. Un joueur imaginaire ne lit pas les cartes : ces chiffres comparent des règles, ils ne prédisent pas la note d'une vraie personne.

## Les limites connues

- **Une vieille sauvegarde peut se rejouer.** Un joueur qui en garde une copie peut accuser deux fois. Sans base de données, on ne peut pas l'empêcher. Il ne triche que contre lui-même.
- **Une sauvegarde est limitée à 200 000 caractères.** Il faudrait environ mille trios refusés pour y arriver.
- **Une copie de sa partie ne se relit qu'avec le même secret.** Il n'y a pas de compte : on l'emporte dans un fichier, sur la même installation ou avec le même `.env`.

## Et Neo4j ?

Le plan d'origine mettait les parties dans Neo4j, derrière une API NestJS. **On ne l'a pas fait pour les parties** :

| | Les parties dans Neo4j | Les sauvegardes signées (aujourd'hui) |
|---|---|---|
| Ce qu'il faut faire tourner | deux services et une base à sauvegarder | un seul conteneur, sans état |
| Plusieurs serveurs | une base partagée | rien à faire |
| Reprendre sur un autre appareil | oui, avec un compte | oui, avec une copie |
| Empêcher d'accuser deux fois | oui | non |

NestJS n'apporterait rien ici : les quatre routes tiennent dans Next.

Là où Neo4j a du sens, c'est **pour l'affaire elle-même** : ranger qui dit être où et quand, et laisser le graphe trouver les contradictions. C'est un outil d'atelier, à côté de `verifier.py`. Le jeu n'en dépend pas.

```sh
make graphe    # lance Neo4j, range l'affaire, et cherche
```

Puis ouvre <http://localhost:7474> (`neo4j`, mot de passe `velours-noir`) et tape `MATCH (n) RETURN n`. La base est jetable, et ouverte à ta machine seulement. `make down` l'arrête.

```
(:Piece)-[:PLACE]->(:Presence {sens, debut, fin})-[:DE]->(:Personne)
                   (:Presence)-[:A]->(:Lieu)-[:DANS]->(:Lieu)
(:Piece)-[:LIEN {n, raison}]->(:Piece)        (:Piece)-[:ACCORD]->(:Piece)
```

Une présence a un sens : `la` (il y est tout le temps), `jamais` (il n'y est pas) ou `passe` (il y vient, on ne sait pas quand). Qui est où, d'après chaque carte, est dans [graphe.json](../atelier/graphe.json). Les requêtes sont dans [graphe.py](../atelier/graphe.py).

**Ce qu'il trouve, sans qu'on lui donne les liens :**

- 33 paires de cartes qui se contredisent, et **six liens sur neuf** (1, 2, 3, 4, 7, 8). Les trois autres comparent un objet, une signature ou une panne de courant : ils restent écrits dans l'affaire.
- Une seule personne sans alibi pendant les six changements de disque.
- **Un défaut que personne n'avait vu.** Le barman se reprend sur une heure, et le jeu refusait le fil entre ses deux phrases. La paire est maintenant dans `aussi`.

`graphe.py` échoue si le graphe et l'affaire ne sont plus d'accord, et la CI le lance à chaque PR.
