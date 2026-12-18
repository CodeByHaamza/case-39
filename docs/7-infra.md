# L'infra

Lancer, configurer, tester et publier le jeu. Le fonctionnement interne est dans [la technique](3-technique.md).

## Lancer

Sans Docker, pour coder (Node 24) :

```sh
make install     # une seule fois
make dev         # http://localhost:3000
```

Avec Docker 25 ou plus récent, comme en production :

```sh
cp .env.example .env        # puis remplis CASE39_SECRET
openssl rand -base64 48     # pour tirer un secret
make up                     # http://localhost:3000
make logs
make down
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

La commande lance le vérificateur de l'affaire, le format, le lint, les types, les tests, le build et le test de bout en bout. Il faut Python 3 : les tests comparent le moteur à l'atelier.

`make images` compare dix-huit écrans à leurs images de référence, dans le conteneur de Playwright : les mêmes polices et le même navigateur partout. Si le changement est voulu, `make images-refaire` les reprend, et on les regarde avant de les enregistrer.

### Avant chaque commit

`make install` (ou `make hooks`) branche [.githooks/pre-commit](../.githooks/pre-commit). En quelques secondes, et seulement sur ce qui change, il refuse un fichier `.env`, une affaire qui ne se résout plus, un mauvais format, une erreur de lint ou de type.


## La CI

[.github/workflows/ci.yml](../.github/workflows/ci.yml) tourne à chaque push sur `main` et sur chaque pull request.

| Job | Ce qu'il fait |
|---|---|
| `affaire` | l'affaire se résout, avec un seul coupable |
| `qualite` | format, lint, types, tests, build |
| `e2e` | une vraie partie dans Chromium |
| `images` | neuf écrans comparés au pixel ; s'ils diffèrent, les images sont jointes au run |
| `image` | construit l'image, vérifie qu'elle refuse de jouer sans secret, rejoue le test de bout en bout **contre le conteneur**, puis cherche les failles avec Trivy |
| `publier` | sur `main` seulement, et si tout le reste est vert : pousse l'image sur GHCR |

Si le test de bout en bout casse, son rapport est joint au run pendant sept jours.

Dependabot propose les mises à jour chaque semaine, et la CI les teste. Deux versions majeures sont bloquées exprès : `@types/node` (le jeu tourne sur Node 24) et TypeScript 7 (le lint ne le suit pas encore).

## Publier une version

```sh
git tag v0.2.0 && git push origin v0.2.0
```

[.github/workflows/kit.yml](../.github/workflows/kit.yml) vérifie l'affaire, fabrique les PDF du kit papier et les joint à la release GitHub.

## L'image

Publiée sur `ghcr.io/codebyhaamza/case-39`, avec deux étiquettes : `latest`, et `sha-<commit>` pour revenir en arrière. Le paquet est privé, comme le dépôt.

- Trois étapes : les dépendances, le build, puis ce qui tourne. npm n'est pas dans l'image finale.
- Le jeu tourne sans droits, avec l'utilisateur `node`. Avec `docker compose`, le disque est aussi en lecture seule.
- Docker demande `/api/sante` toutes les trente secondes.

## Pas en place

**Aucune mise en ligne** : c'est voulu, la CI s'arrête à l'image. Le jour venu, il restera à choisir un hébergement, mettre HTTPS devant, limiter le nombre de requêtes par joueur et surveiller `/api/sante`.
