# L'infra

Lancer, configurer, tester et publier le jeu. Le fonctionnement interne est dans [la technique](3-technique.md).

## Lancer

Pour jouer, avec Docker 25 ou plus récent :

```sh
make jouer       # http://localhost:3000
```

La commande tire un secret au hasard la première fois et le range dans `.env`. Garde ce fichier : sans lui, les parties en cours ne se relisent plus. `make jouer PORT=4000` change le port.

Sans rien installer : le dépôt s'ouvre dans [un Codespace](https://codespaces.new/CodeByHaamza/case-39), et le jeu s'y lance tout seul ([.devcontainer](../.devcontainer/devcontainer.json)).

Sans Docker, pour coder (Node 24) :

```sh
make install     # une seule fois
make dev         # http://localhost:3000
```

Pas à pas, sans `make` :

```sh
cp .env.example .env        # puis remplis CASE39_SECRET
openssl rand -base64 48     # pour tirer un secret
docker compose up --build -d
docker compose logs -f
docker compose down
```

`make` tout seul affiche toutes les commandes. Sous Windows, lance-les depuis Git Bash.

## Configurer

| Variable | Obligatoire | À quoi elle sert |
|---|---|---|
| `CASE39_SECRET` | en production, 32 caractères au moins | signe les sauvegardes |
| `CASE39_SECRET_ANCIEN` | non | pendant un changement de secret, relit les parties en cours |
| `PORT` | non, 3000 par défaut | le port sur ta machine, avec `docker compose` |
| `CASE39_AFFAIRES`, `CASE39_DOCUMENTS` | non | d'autres dossiers pour l'affaire et les images des documents |

Le secret n'est **ni dans le dépôt, ni dans l'image**. S'il manque, `docker compose` refuse de démarrer. Un conteneur lancé à la main démarre, mais se déclare malade et refuse de jouer.

### Changer de secret

1. Mets l'ancien dans `CASE39_SECRET_ANCIEN`, et un nouveau dans `CASE39_SECRET`.
2. Relance avec `make up`. Les parties en cours continuent, et chacune est signée avec le nouveau secret dès qu'elle est rouverte.
3. Après quelques semaines, vide `CASE39_SECRET_ANCIEN`. Les parties jamais rouvertes entre-temps seront perdues.

**Si le secret a fuité**, saute l'étape 1 : ne garde pas l'ancien. Toutes les parties en cours sont perdues, mais personne ne peut plus en fabriquer une fausse.

## Vérifier avant de pousser

```sh
make check
```

La commande lance le vérificateur de l'affaire, le format, le lint, les types, la chasse au code mort (knip), les tests, le build et le test de bout en bout. Il faut Python 3 : les tests comparent le moteur à l'atelier.

`make images` compare trente-trois écrans à leurs images de référence, dans le conteneur de Playwright : les mêmes polices et le même navigateur partout. Si le changement est voulu, `make images-refaire` les reprend, et on les regarde avant de les enregistrer.

### Avant chaque commit

`make install` (ou `make hooks`) branche [.githooks/pre-commit](../.githooks/pre-commit). En quelques secondes, et seulement sur ce qui change, il refuse un fichier `.env`, une affaire qui ne se résout plus, un mauvais format, une erreur de lint ou de type.

## La CI

[.github/workflows/ci.yml](../.github/workflows/ci.yml) tourne à chaque push sur `main` et sur chaque pull request.

| Job | Ce qu'il fait |
|---|---|
| `affaire` | chaque affaire se résout, avec un seul coupable |
| `graphe` | l'affaire rangée dans Neo4j, qui cherche les contradictions |
| `qualite` | format, lint, types, code mort, tests, build |
| `e2e` | tout le jeu dans Chromium, en trois morceaux côte à côte |
| `images` | trente-trois écrans comparés au pixel ; s'ils diffèrent, les images sont jointes au run |
| `image` | construit l'image, vérifie qu'elle refuse de jouer sans secret, joue une partie entière et les décors de chaque affaire **contre le conteneur**, puis cherche les failles avec Trivy |
| `tout` | vert si tous les autres le sont : c'est le seul contrôle exigé avant une fusion |
| `publier` | sur `main` seulement, et si tout le reste est vert : pousse l'image sur GHCR |

Si le test de bout en bout casse, son rapport est joint au run pendant sept jours.

[.github/workflows/accueil.yml](../.github/workflows/accueil.yml) laisse un mot sur chaque pull request, quand elle s'ouvre et quand elle est fusionnée. Il a le droit d'écrire, donc il ne télécharge jamais le code de la PR : il se réveille après la CI (`workflow_run`), puis à la fusion.

Dependabot propose les mises à jour chaque semaine, et la CI les teste. Deux versions majeures sont bloquées exprès : `@types/node` (le jeu tourne sur Node 24) et TypeScript 7 (le lint ne le suit pas encore).

## Publier une version

```sh
git tag v1.1.0 && git push origin v1.1.0
```

[.github/workflows/kit.yml](../.github/workflows/kit.yml) vérifie l'affaire, fabrique les PDF du kit papier et les joint à la release GitHub.

## L'image

Publiée sur `ghcr.io/codebyhaamza/case-39/jeu`, avec deux étiquettes : `latest`, et `sha-<commit>` pour revenir en arrière.

- Trois étapes : les dépendances, le build, puis ce qui tourne. npm n'est pas dans l'image finale.
- Le jeu tourne sans droits, avec l'utilisateur `node`. Avec `docker compose`, le disque est aussi en lecture seule.
- Docker demande `/api/sante` toutes les trente secondes.

## Pas en place

**Aucune mise en ligne** : c'est voulu, la CI s'arrête à l'image. Le jour venu, il restera à choisir un hébergement, mettre HTTPS devant, limiter le nombre de requêtes par joueur et surveiller `/api/sante`.
