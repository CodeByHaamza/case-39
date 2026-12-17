# La feuille de route

Case 39 est un projet perso : il avance sur le temps libre, sans date. Une étape ne commence que si la précédente a donné envie. Les étapes 0 et 1 peuvent se faire en même temps.

| Étape | Ce qu'on obtient |
| --- | --- |
| 0. Le papier | L'affaire testée sur une table, par de vraies personnes |
| 1. Le prototype | L'affaire jouable à l'écran : les zones, les suspects, le tableau en liège |
| 2. Le serveur | Neo4j, l'API et Docker : le jeu tourne avec une seule commande |
| 3. Le club | Le vrai jeu : le bureau, les lieux en pixel, les dialogues |
| 4. La finition | Le son, la fin, les clins d'œil, l'accessibilité |
| 5. La mise en ligne | Le jeu en ligne, surveillé, puis dans le portfolio |

## 0. Le papier

- [x] Écrire l'affaire 1, et vérifier par programme qu'elle se résout d'une seule façon
- [x] Choisir le style, dessiner et valider les six personnages
- [x] Traduire l'affaire en anglais, refaire les cartes, les fiches et les documents
- [ ] Imprimer en couleur, à 100 %, les cartes en recto verso, et découper
- [ ] La faire jouer à une première personne, toi en meneur, puis à une deuxième
- [ ] Remplir la fiche de test après chaque partie (dernière page du livret du meneur)
- [ ] Corriger `affaire/the-last-note.json`, relancer `verifier.py` et `fabriquer.py`

**Fini quand** quelqu'un l'a résolue sans qu'on lui souffle, et demande s'il y en a une autre.

## 1. Le prototype jouable

Le but : savoir si tirer un fil à l'écran est agréable, sur la vraie affaire, avec ses vrais personnages.

### Le socle

- [ ] Un dossier `jeu/` : Next.js, TypeScript, React Flow pour le tableau
- [ ] Le serveur garde l'affaire : le navigateur ne reçoit une carte qu'une fois trouvée
- [ ] Une partie par navigateur, gardée en mémoire, et une sauvegarde pour reprendre le lendemain
- [ ] La CI prête dès le premier jour : `verifier.py`, le lint, les tests, le build
- [ ] Les tests du moteur : un trio juste, un trio faux, une carte jamais donnée trop tôt

### Les zones

- [ ] La carte du club de la maquette, avec ses cinq lieux cliquables
- [ ] Fouiller un lieu fait tomber ses cartes dans la pile
- [ ] La régie reste fermée jusqu'à la carte X4

### Les personnages

- [ ] Interroger un suspect : ses déclarations deviennent des cartes
- [ ] Ses questions, avec sa voix, ses quatre visages et ses répliques
- [ ] Sa quatrième humeur quand on touche à ce qu'il cache, et la phrase de Clara sur les masques avant le premier indice
- [ ] Miles aimable jusqu'au bout : rien dans son jeu ne doit le désigner

### Le tableau en liège

- [ ] Punaiser et déplacer les cartes, tirer un fil rouge entre deux
- [ ] Donner la raison (l'heure, le lieu ou l'objet) et une phrase
- [ ] Proposer par trois : « all three hold » ou « it doesn't hold », sans dire lequel cloche
- [ ] Un trio juste donne ses cartes rouges, et ce qu'elles ouvrent
- [ ] Le café : trois gorgées, trois pistes, puis « It's cold. Like you. »
- [ ] Le rapport : qui, comment, pourquoi, une note sur 12 et un grade

**Fini quand** deux personnes l'ont finie à l'écran sans aide, et que tirer un fil fait plaisir même sans histoire autour.

## 2. Le serveur pour de vrai

- [ ] `docker compose` avec l'écran, l'API (NestJS) et Neo4j, et un `Makefile` : `make up`, `make test`, `make reset`
- [ ] L'affaire chargée dans le graphe au démarrage, depuis le même JSON
- [ ] Les parties dans Neo4j, une par joueur, plus en mémoire
- [ ] Les deux requêtes de [la technique](3-technique.md) : qui ment sur un lieu, qui n'a pas d'alibi
- [ ] Des requêtes avec des paramètres seulement, jamais du texte de joueur collé dedans
- [ ] Des tests avec un vrai Neo4j dans la CI, et un test qui vérifie que F12 ne montre rien

**Fini quand** `make up` sur une machine neuve suffit pour jouer.

## 3. Le club

- [ ] Le bureau de l'inspecteur en écran d'accueil et de pause, avec la photo où l'on plonge
- [ ] Les cinq lieux en pixel, où l'on marche, avec la pluie
- [ ] La loupe : rester appuyé assombrit la pièce et fait briller ce qui compte (un bouton sur téléphone)
- [ ] Les questions qui n'apparaissent qu'avec la bonne pièce en main
- [ ] Le carnet de liens et la soirée minute par minute, dans le jeu
- [ ] Les réglages en cigarettes
- [ ] L'agent Perrin dessiné dans le même trait que les autres
- [ ] Jouable au téléphone comme à l'ordinateur

**Fini quand** on joue toute l'affaire sans jamais tomber sur un écran qui ressemble à un site web.

## 4. La finition

- [x] Les quatre humeurs par portrait
- [ ] Le dark jazz, la pluie, une note par lettre, une voix par personnage
- [ ] Le tourne-disque : réécouter le solo et entendre soi-même la seconde qui descend à 11:05
- [ ] Le trait rouge de la fin, de la victime au coupable
- [ ] Les clins d'œil : le Rubik's Cube, le masque, `MATCH (n) RETURN n`, les cinq clics
- [ ] L'accessibilité : un fil validé plus épais pour les daltoniens, les mouvements réduits, le clavier
- [ ] Faire relire l'anglais par quelqu'un dont c'est la langue

## 5. La mise en ligne

- [ ] Revérifier le nom : « Case 39 » est aussi un film d'horreur de 2009
- [ ] Vérifier les droits de tout : les polices sont libres, la musique est à composer ou à choisir libre
- [ ] Le dépôt sur GitHub, privé d'abord, avec la CI qui refuse une affaire sans solution
- [ ] Le déploiement automatique : les images Docker, un hébergement à choisir
- [ ] Une supervision simple : le jeu répond, les erreurs remontent
- [ ] Faire jouer des inconnus et lire leurs retours
- [ ] Le jeu dans le portfolio, **une fois fini** et pas avant, sans dévoiler le coupable

## Ce que ça raconte en entretien DevOps

- Une CI avec un vrai test métier : une affaire qui ne se résout pas ne part pas en ligne.
- Tout le jeu monte avec `docker compose`, et se déploie tout seul.
- Un graphe Neo4j qui trouve les contradictions, et un serveur qui ne laisse rien fuiter.
- Un service supervisé, avec de vrais joueurs dessus.

## Ce qui t'attend à décider

- [ ] L'âge conseillé : une strangulation et un chantage, plutôt 12 ans et plus ?
- [ ] Le mobile : Miles à plaindre un peu, ou plus froid ?
- [ ] Le vrai nom de Clara, Klara Belinski : à garder ?
- [ ] L'hébergement, et la musique

## Plus tard

- **L'affaire 2** : Lou, le prêteur de Victor, ferait un bon point de départ. Perrin revient et monte en grade si le joueur est bon.
- **Le journal du lendemain**, imprimé d'après le rapport du joueur, qu'il ait juste ou non.
- **Une vraie boîte** : quarante cartes, une enveloppe scellée pour la régie, un exemplaire chez un imprimeur à la demande.

## Pas avant longtemps

Les comptes joueurs, un éditeur d'affaires, les dialogues générés par IA : avec une seule heure inventée, on ne pourrait plus garantir que l'enquête se résout.
