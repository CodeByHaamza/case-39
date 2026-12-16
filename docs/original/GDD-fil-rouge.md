# Game Design Document (GDD) — *Fil Rouge* *(titre provisoire)*

> **Pitch en une phrase :** Un jeu d'enquête policière en Point & Click dans une ambiance *Film Noir* des années 1930, où le carnet d'indices et le tableau en liège du détective sont propulsés par une base de données graphe **Neo4j**.

---

## 1. Direction Artistique & Sonore

### Visuel (façon *Spider-Noir* / polar années 30)
* **Palette :** Noir et blanc très contrasté (*chiaroscuro*), ombres franches à l'encre, légère trame BD (*halftone*) et pluie animée en surcouche.
* **La règle du Rouge :** Une seule couleur dans tout le jeu — le **rouge** (les fils qui relient les indices sur le tableau, les zones clés en mode Loupe, un détail précis sur une scène de crime).
* **Personnages & Animations :**
  * Portraits expressifs avec 4 états par personnage : `idle` (neutre), `talking` (bouche animée pendant le défilement du texte), `nervous` (regard fuyant / sueur quand un alibi vacille) et `cornered` (quand la contradiction est prouvée).
  * Micro-animations CSS / Canvas : clignement des yeux, fumée de cigarette en boucle, respiration légère (*Framer Motion*).

### Audio (Dark Jazz & Voix rétro)
* **Musique :** Pistes **Dark Jazz / Noir Jazz** libres de droits (contrebasse lente, saxo feutré, batterie aux balais) passées dans un effet **Bitcrusher** (rendu rétro 8-bit / lo-fi assorti aux voix) + filtre passe-bas dynamique (son étouffé en exploration, plus net en confrontation).
* **Voix des personnages (Web Audio API) :** Synthèse sonore grave à chaque lettre affichée (style *Animal Crossing* / *Undertale*, version polar sombre) :
  * *Détective :* grave, rauque, rythme posé.
  * *Patron du club :* basse lourde et sèche.
  * *Chanteuse :* tonalité feutrée.
  * *Pianiste :* clics rapides et nerveux.

---

## 2. Boucle de Gameplay & Mécaniques

### 1. Explorer (Point & Click + Mode Loupe)
* Navigation entre 4 à 6 décors fixes cliquables.
* **Mode Loupe (`Espace` maintenu) :** assombrit la scène et fait briller légèrement en rouge les points d'intérêt pour éviter le *pixel-hunting*.
* Cliquer sur un élément pertinent débloque un nœud `Indice` dans Neo4j.

### 2. Interroger (Dialogues conditionnels)
* Dialogues à choix multiples. Certaines répliques ne s'affichent que si le joueur possède un `Indice` précis.
* Débloque des nœuds `Temoignage` (avec lieu et horaire affirmé).

### 3. Le Tableau d'Enquête (`@xyflow/react` + Neo4j)
* Mur en liège interactif où le joueur épingle ses cartes (`Suspect`, `Indice`, `Temoignage`, `Lieu`) et tire des **fils rouges** entre elles.
* Lorsqu'il valide un lien entre deux éléments contradictoires, l'API interroge Neo4j (`CONTREDIT`), déclenche une animation de confrontation sobre (zoom sur le suspect, ombre sur le visage, accord grave de contrebasse) et débloque la suite de l'enquête.

### 4. La Tasse de Café (Système d'indices diégétique et limité)
* Posée sur le bureau, elle se vide visuellement à chaque utilisation (**3 gorgées max** par affaire) :
  1. **Tasse pleine → Gorgée 1 :** piste large (zone ou tranche horaire suspecte).
  2. **À moitié vide → Gorgée 2 :** piste ciblée (désigne un des deux éléments à croiser).
  3. **Fond de tasse → Gorgée 3 :** pointe les deux cartes exactes à relier.
  4. **Tasse vide (marc au fond) :** plus d'indices disponibles (cliquer encore déclenche une réplique sarcastique du détective sur le café froid).

### 5. Le Rapport de Police Final (Conclusion)
* Pour clore l'affaire, le joueur remplit 3 emplacements sur son rapport final : **[Qui]** / **[Comment]** / **[Pourquoi]**, puis reçoit un rang selon sa précision et le café consommé.

---

## 3. Références & Easter Eggs Validés

* **Le Rubik's Cube caché (*Spider-Noir*) :** dissimulé dans le bureau du détective. En cliquant dessus : *« Des couleurs… je comprends pas ce truc. On dirait du bruit pour les yeux. »*
* **La vibe *Velvet Room* :** la chanteuse ou le pianiste du club lâche une phrase cryptique sur « les masques que portent les gens » et le « destin » si on leur parle avant d'avoir trouvé le moindre indice.
* **L'injection Cypher bloquée :** taper `MATCH (n) RETURN n` ou `sudo` dans la barre de recherche du carnet déclenche une réplique du détective (*« Ici on résout les affaires à l'ancienne, pas en tricotant la base de données. »*).
* **Le classique Point & Click :** cliquer 5 fois sur un objet banal (cendrier, vieux téléphone) déclenche une réaction agacée ou absurde.

---

## 4. Scénario Pilote — Affaire 1 : *La Dernière Note*

* **Lieu :** *Le Velours Noir*, club de jazz enfumé près des docks, un soir d'orage (4 zones : Salle du club, Loge privée, Régie son, Ruelle arrière).
* **Le crime :** **Arthur Vance**, saxophoniste star, est retrouvé mort dans sa loge à **23h30**. Pourtant, toute la salle jure l'avoir entendu jouer son solo derrière le rideau jusqu'à **23h20**, alors qu'il était déjà mort depuis 30 minutes.
* **Les suspects :**
  * **Clara Bell (Chanteuse) :** ex-compagne vue sortant de la loge à 22h50 ; cache une lettre de chantage.
  * **Victor Moretti (Patron du club) :** endetté, en conflit de contrat avec Arthur ; prétend être resté dans son bureau.
  * **Miles K. (Pianiste) :** éternel second, seul à avoir la clé de la **régie son** (indice clé : un vinyle d'enregistrement caché qui a diffusé le solo en différé pour fabriquer un alibi collectif).
  * **Sam (Barman) :** témoin clé depuis le comptoir, mais ment sur un horaire pour couvrir Clara.

---

## 5. Architecture Technique & Modèle Neo4j

### Stack & Déploiement Local
* **Front-end :** Next.js + React + `@xyflow/react` (tableau d'enquête) + Framer Motion + Web Audio API.
* **Back-end :** NestJS + `neo4j-driver` (TypeScript).
* **Base de données :** **Neo4j** (conteneur Docker avec script `seed/case-01.cypher` chargé automatiquement au lancement).
* **Packaging :** `docker-compose.yml` + `Makefile` (`make up`, `make reset-case`, `make test`) pour lancer le jeu en local en une commande, et déployable tel quel sur un futur VPS.

### Schéma Graphe Neo4j
* **Nœuds :**
  * `(:Suspect {id, name, role, expression})`
  * `(:Lieu {id, name})`
  * `(:Indice {id, title, description, hour, discovered})`
  * `(:Temoignage {id, text, claimedHour, discovered})`
* **Relations :**
  * `(Suspect)-[:A_DECLARE]->(Temoignage)`
  * `(Indice)-[:PROUVE_PRESENCE {hour}]->(Lieu)`
  * `(Indice)-[:CONTREDIT {reason, solved}]->(Temoignage)`

---

## 6. Roadmap de Développement (Par étapes)

1. **Étape 1 — Socle Docker & Neo4j :** Créer le repo, le `docker-compose.yml` (`web` + `api` + `neo4j`) et le script `case-01.cypher` avec toute l'affaire jouable en requêtes Cypher.
2. **Étape 2 — Prototype Tableau d'Enquête :** Brancher `@xyflow/react` à l'API NestJS pour tirer des fils rouges, détecter les contradictions et faire fonctionner la tasse de café (3 indices).
3. **Étape 3 — Exploration Point & Click & Dialogues :** Ajouter les 4 décors cliquables, le Mode Loupe (`Espace`), l'inventaire et les dialogues conditionnels.
4. **Étape 4 — Polish Audio & Visuel :** Intégrer les portraits animés, les voix synthétisées Web Audio API, le Dark Jazz bitcrushed, les Easter Eggs et la CI GitHub Actions.
