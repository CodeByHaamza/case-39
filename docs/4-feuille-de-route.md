# La feuille de route

Case 39 est un projet perso : il avance sur le temps libre, sans date. Une étape ne commence que si la précédente a donné envie. Le test sur papier est abandonné (17 décembre 2026) : l'affaire sera testée à l'écran, à la fin de l'étape 1.

**Au 18 décembre 2026**, l'affaire se joue en entier. Ce qui manque demande de vrais joueurs, quelques dessins, ou ta décision.

| Étape | Ce qu'on obtient | Où on en est |
| --- | --- | --- |
| 0. Le papier | L'affaire écrite, vérifiée, et un kit à imprimer | fait |
| 1. Le prototype | L'affaire jouable à l'écran : les zones, les suspects, le tableau en liège | codé, **pas encore testé par quelqu'un** |
| 2. Le serveur | Le jeu tourne avec une seule commande | fait |
| 3. Le club | Le vrai jeu : le bureau, les lieux en pixel, les dialogues | il manque Perrin |
| 4. La finition | Le son, la fin, les clins d'œil, l'accessibilité | il manque le tourne-disque |
| 5. La mise en ligne | Le jeu en ligne, surveillé, puis dans le portfolio | pas commencé, c'est voulu |

## Le plan en cours

Validé le 17 décembre 2026. Chaque lot est une branche, une PR et un jalon sur [GitHub](https://github.com/CodeByHaamza/case-39/milestones).

| Lot | Ce qu'on obtient | Où on en est |
| --- | --- | --- |
| 1. Ce qui se voit | Les cartes avec leur image, le glisser-déposer, les cadres, les réglages à leur place | fait |
| 3. La ruelle jouable | On marche dans la ruelle, on ramasse les objets un par un. On s'est arrêté là pour la tester | fait, testé |
| 4. Les autres lieux | Quatre lieux, les suspects dedans, la loupe | fait, testé |
| 5. L'écran d'enquête | Le club ou le tableau en plein écran, sans colonne, téléphone compris. Deux documents se lisent côte à côte | fait |
| 6. Les testeurs | Cinq testeurs à l'aveugle, un programme qui joue des milliers de parties, puis les corrections de l'affaire ([ce qu'ils ont montré](3-technique.md#les-testeurs-vrais-et-imaginaires)) | fait |
| 7. Les films et le son | On commence dans son bureau, et on va au tableau à pied. Un film au début et à la fin, la ligne des suspects, le duel, sept épilogues, des bruits et des voix partout, et des dialogues réécrits | codé, **à toi de tester** |
| 8. Les fenêtres | Chaque fenêtre devient un objet posé sur la table : la lettre et son trombone, le carnet à spirale, la feuille quadrillée, la serviette du café, les photos au liège, le télégramme, la pochette d'allumettes | codé, **à toi de tester** |
| 9. Les langues | L'espagnol, l'allemand, l'italien et le portugais du Brésil : l'écran, l'affaire et les documents en image | codé, **à faire relire par quelqu'un dont c'est la langue** |
| 10. Le graphe | Neo4j comme outil d'atelier : il trouve seul six liens sur neuf, et il a montré un fil défendable que le jeu refusait ([comment](3-technique.md#et-neo4j-)) | fait |
| 11. Le tourne-disque | Dans la régie, on fait tourner le plateau, et un doigt posé dessus ralentit le solo | commencé, mis de côté |
| 12. Le tiroir | Chez l'inspecteur, un tiroir à cinq chiffres, et la seule chose du jeu qui soit en couleurs | fait |
| 13. La musique | Un morceau de jazz sombre par affaire, composé pour le jeu et joué par le code : aucun droit à demander | fait |
| 14. Plusieurs affaires | Le jeu sait en ranger plusieurs : une sauvegarde, une carte et des mots par affaire, et la suivante ne s'ouvre qu'une fois la précédente close | fait |
| 15. L'affaire 2 | « La Dernière Course », dans un dépôt de taxis sous la neige : on relève des empreintes à la poudre, et ça finit par une poursuite | fait |
| 16. L'affaire 3 | Un drame de famille dans un petit appartement de Brooklyn : un adultère, un mensonge, un héritage. Elle finit au corps à corps, face à un couteau | à écrire |

Demandé et validé le 18 décembre 2026 : trois affaires en tout, et un face-à-face différent à la fin de chacune. À la fin de la première, selon ce que le joueur a décidé, un coup de téléphone amène la deuxième. À la fin de la deuxième, une jeune veuve pousse la porte du bureau. La règle du duel vaut pour les trois : rien ne l'annonce, et un innocent ne s'en prend jamais à l'inspecteur.

Les étapes ci-dessous sont le plan d'origine.

## 0. Le papier

- [x] Écrire l'affaire 1, et vérifier par programme qu'elle se résout d'une seule façon
- [x] Choisir le style, dessiner et valider les six personnages
- [x] Traduire l'affaire en anglais, refaire les cartes, les fiches et les documents
- [x] Relire ce que les maîtres du genre en disent : [les leçons](6-les-maitres.md), le 17 décembre 2026

**Le test sur table est abandonné** le 17 décembre 2026. Il passe à l'écran, à la fin de l'étape 1. Le kit se refait avec `make fabriquer`, si l'envie revient.

## 1. Le prototype jouable

Le but : savoir si tirer un fil à l'écran est agréable, sur la vraie affaire, avec ses vrais personnages. C'est aussi le premier test de l'affaire, puisque le papier est abandonné.

Le jeu se code **en anglais et en français** dès le départ : le moteur lit les deux versions de l'affaire. Les quatre autres langues sont arrivées au lot 9.

Quatre lots, et chacun finit par quelque chose à voir ou à tester.

### Lot 1 : le moteur, sans écran

- [x] Un dossier `jeu/` : Next.js, TypeScript
- [x] Les règles de `verifier.py` en TypeScript, et des tests qui les comparent au Python sur toutes les parties possibles, dans les deux langues
- [x] Les trios, et un ou deux fils acceptés quand il reste moins de trois liens à trouver
- [x] Le café : trois gorgées, l'indice du lien le plus proche, de plus en plus net
- [x] Les tests du moteur : un trio juste, un trio faux, une carte jamais donnée trop tôt
- [x] La CI prête : `verifier.py`, le lint, les tests, le build


### Lot 2 : le tableau, sans décor

- [x] Le serveur garde l'affaire : le navigateur ne reçoit une carte qu'une fois trouvée
- [x] Une partie par navigateur, et une sauvegarde signée pour reprendre le lendemain
- [x] Les lieux et les suspects en simples boutons : fouiller fait tomber les cartes dans la pile
- [x] Punaiser et déplacer les cartes, tirer un fil rouge entre deux (React Flow)
- [x] Donner la raison (l'heure, le lieu ou l'objet) en voyant ce que dira l'inspecteur, et une phrase
- [x] Proposer par trois : « all three hold » ou « it doesn't hold », sans dire lequel cloche
- [x] Un trio juste donne ses cartes rouges, et ce qu'elles ouvrent
- [x] Le choix de la langue, anglais ou français
- [ ] **Premier test** : une personne joue, on la regarde sans rien dire


### Lot 3 : le club

- [x] La carte du club de la maquette, avec ses cinq lieux cliquables
- [x] La régie reste fermée jusqu'à la carte X4
- [x] Interroger un suspect : ses déclarations deviennent des cartes
- [x] Ses questions, avec sa voix, ses quatre visages et ses répliques
- [x] Sa quatrième humeur quand on touche à ce qu'il cache, et la phrase de Clara sur les masques avant le premier indice
- [x] Miles aimable jusqu'au bout : rien dans son jeu ne doit le désigner

### Lot 4 : la fin

- [x] Le café à l'écran : trois tasses, puis il est froid
- [x] Le défi au lecteur : quand tout est sur le tableau, l'inspecteur le dit
- [x] La fin en scène : on choisit qui confronter, on pose ses pièces une par une, il craque ; la fin ratée si on s'est trompé
- [x] La note sur 12 et le grade
- [ ] **Deuxième test**, avec deux personnes : noter où chacune bloque, et ce qui la fait accuser quelqu'un
- [x] Après les testeurs à l'aveugle, corriger `affaire/the-last-note.json`, relancer `verifier.py` et `fabriquer.py`


**Fini quand** deux personnes l'ont finie à l'écran sans aide, et que tirer un fil fait plaisir même sans histoire autour.

## 2. Le serveur pour de vrai

- [x] `docker compose` et un `Makefile` : `make up`, `make check`, `make reset`
- [x] Les parties gardées dans le navigateur, signées par le serveur : ni base, ni compte
- [x] Un test qui vérifie que F12 ne montre rien, et un test de bout en bout contre le conteneur
- [x] La CI qui construit l'image, la teste, cherche ses failles et la publie en privé
- [x] Neo4j pour ranger l'affaire et chercher ses contradictions, avec `make graphe`. Les parties restent des sauvegardes signées : [les raisons](3-technique.md#et-neo4j-).

**Fini quand** `make up` sur une machine neuve suffit pour jouer. Il faut Docker et un secret dans `.env` : [l'infra](7-infra.md).

## 3. Le club

- [x] Le bureau de l'inspecteur en écran d'accueil et de pause, avec le dossier où l'on plonge
- [x] Les cinq lieux en pixel, où l'on marche, avec la pluie et les suspects dedans
- [x] La loupe : rester appuyé assombrit la pièce et fait briller ce qui compte, avec un bouton sur téléphone
- [x] Les questions qui n'apparaissent qu'avec la bonne pièce en main
- [x] Le carnet de liens et la soirée minute par minute, dans le jeu
- [x] Les réglages en cigarettes
- [ ] L'agent Perrin dessiné dans le même trait que les autres (**il faut le dessiner**)
- [x] Jouable au téléphone comme à l'ordinateur

**Fini quand** on joue toute l'affaire sans jamais tomber sur un écran qui ressemble à un site web.

## 4. La finition

- [x] Les quatre humeurs par portrait
- [x] La pluie : calculée par le navigateur, muette tant qu'on ne l'allume pas dans les réglages
- [x] Un thème au piano, une note par lettre, une voix par personnage : tout est calculé par le navigateur
- [x] Un film à la première ouverture, et un film à la fin, avec l'orage et les sous-titres
- [x] La ligne des suspects, le duel avec le vrai coupable, et un épilogue par issue, innocents compris
- [ ] Le tourne-disque : réécouter le solo et entendre soi-même la seconde qui descend à 11:05 (**il faut le solo** : le moteur de son sait maintenant le jouer)
- [x] Le trait rouge de la fin, de la victime au coupable
- [x] Quatre clins d'œil : le masque de Clara, `MATCH (n) RETURN n` dans le carnet, les cinq clics sur la lampe du bureau, et le tiroir du bas, dont les cinq chiffres ne sont connus que du serveur (`jeu/src/serveur/tiroir.ts`)
- [x] Le Rubik's Cube, posé sur le bureau une fois le tiroir ouvert : on le reprend d'un clic, et « Défaire un tour » le remet toujours en ordre
- [x] Les retours après l'affaire 2 : un clic n'importe où fait avancer un dialogue, le face-à-face se rejoue, une porte qui s'ouvre a son film, et la raison d'un fil se choisit en un clic
- [x] L'accessibilité : un fil validé plus épais et plein, les mouvements réduits, tout au clavier
- [x] L'espagnol, l'allemand, l'italien et le portugais du Brésil
- [ ] Faire relire chaque langue par quelqu'un dont c'est la langue

## 5. La mise en ligne

- [ ] Revérifier le nom : « Case 39 » est aussi un film d'horreur de 2009
- [ ] Vérifier les droits de tout : les polices sont libres, la musique est à composer ou à choisir libre
- [x] Le dépôt sur GitHub, privé d'abord, avec la CI qui refuse une affaire sans solution
- [ ] Le déploiement automatique : l'image Docker est prête et publiée en privé, l'hébergement reste à choisir
- [ ] Une supervision simple : le jeu répond, les erreurs remontent
- [ ] Faire jouer des inconnus et lire leurs retours
- [ ] Le jeu dans le portfolio, **une fois fini** et pas avant, sans dévoiler le coupable

## Ce que ça raconte en entretien DevOps

- Une CI avec un vrai test métier : une affaire qui ne se résout pas ne part pas en ligne.
- Tout le jeu monte avec `docker compose`, et l'image publiée sort des mêmes couches que celle que la CI a testée.
- Un serveur sans état qui ne laisse rien fuiter, et un test qui le prouve sur toutes les parties possibles.
- Un graphe Neo4j, rempli et interrogé dans la CI, qui trouve les contradictions de l'histoire.
- Plus tard : un service supervisé avec de vrais joueurs.

## Ce qui t'attend à décider

- [ ] L'âge conseillé : une strangulation et un chantage, plutôt 12 ans et plus ?
- [x] Le mobile : Miles reste à plaindre (17 décembre 2026)
- [x] La fin : une scène face au suspect qu'on choisit, plus un formulaire (17 décembre 2026)
- [x] Les liens 1, 2 et 3 n'ont qu'une pièce : on attend le premier test avant d'en ajouter (17 décembre 2026)
- [ ] Le vrai nom de Clara, Klara Belinski : à garder ?
- [x] Neo4j : pour l'affaire seulement
- [ ] Qui dessine les lieux et Perrin : en code, comme les visages, ou avec un outil payant
- [ ] L'hébergement, et la musique

## Plus tard

- **L'affaire 2** : Lou, le prêteur de Victor, ferait un bon point de départ. Perrin revient et monte en grade si le joueur est bon.
- **Le journal du lendemain**, imprimé d'après le rapport du joueur, qu'il ait juste ou non.
- **Une vraie boîte** : quarante cartes, une enveloppe scellée pour la régie, un exemplaire chez un imprimeur à la demande.

## Pas avant longtemps

Les comptes joueurs, un éditeur d'affaires, les dialogues générés par IA : avec une seule heure inventée, on ne pourrait plus garantir que l'enquête se résout.
