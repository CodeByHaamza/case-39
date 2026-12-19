# Case 39 : les commandes de tous les jours. `make` tout seul affiche l'aide.
# Sous Windows, lance-les depuis Git Bash.

PYTHON ?= python
NPM := npm --prefix jeu
COMPOSE := docker compose

.DEFAULT_GOAL := help
.PHONY: help jouer install hooks dev verifier graphe fabriquer documents test e2e images images-refaire check up down logs reset

help: ## Cette aide
	@grep -hE '^[a-z0-9-]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*## "} {printf "  make %-15s %s\n", $$1, $$2}'

jouer: .env ## Lance le jeu et prepare tout ce qu'il faut (il faut Docker, et rien d'autre)
	$(COMPOSE) up --build -d --wait
	@echo
	@$(COMPOSE) port jeu 3000 | sed 's|.*:|  Il pleut toujours. Le bureau est ouvert : http://localhost:|'
	@echo "  Pour fermer : make down"

# Le secret qui signe les sauvegardes : tire au hasard une fois, il ne quitte pas cette machine.
.env:
	@umask 077 && printf 'CASE39_SECRET=%s\n' "$$(openssl rand -hex 32)" > .env
	@echo "Un secret neuf est dans .env. Garde ce fichier : sans lui, tes sauvegardes ne se relisent plus."

install: hooks ## Installe le jeu, le navigateur des tests et les hooks git
	$(NPM) ci
	cd jeu && npx playwright install chromium

hooks: ## Branche le controle d'avant commit (.githooks)
	git config core.hooksPath .githooks

dev: ## Lance le jeu en developpement, sur http://localhost:3000
	$(NPM) run dev

verifier: ## L'affaire se resout-elle encore ?
	$(PYTHON) atelier/verifier.py

fabriquer: ## Refait le kit a imprimer (PDF, dans imprimer/) et les fiches des affaires
	$(PYTHON) atelier/fabriquer.py
	$(PYTHON) atelier/fiche.py

graphe: ## Range l'affaire dans Neo4j, et cherche les contradictions (il faut Docker)
	$(COMPOSE) --profile graphe up -d --wait graphe
	$(PYTHON) atelier/graphe.py

documents: ## Refait les images des documents pour l'ecran
	$(PYTHON) atelier/documents_jeu.py

test: ## Les tests du jeu (il faut Python : ils comparent le moteur a l'atelier)
	$(NPM) test

e2e: ## Le test de bout en bout, dans un vrai navigateur
	$(NPM) run e2e

images: ## Les ecrans ont-ils change ? Compare a e2e/images (il faut Docker)
	cd jeu && sh e2e/images.sh

images-refaire: ## Reprend les images de reference, quand le changement est voulu
	cd jeu && sh e2e/images.sh --update-snapshots

check: verifier ## Tout, comme la CI, avant de pousser (sans les images)
	$(NPM) run format:check
	$(NPM) run lint
	$(NPM) run typecheck
	$(NPM) run inutiles
	$(NPM) test
	$(NPM) run build
	$(NPM) run e2e

up: ## Lance le jeu dans Docker, sur http://localhost:3000 (il faut un .env)
	$(COMPOSE) up --build -d

down: ## Arrete le conteneur
	$(COMPOSE) --profile graphe down

logs: ## Suit les logs du conteneur
	$(COMPOSE) logs -f

reset: ## Efface ce qui se refait : le build, les rapports de tests, le conteneur et son image
	-$(COMPOSE) down --rmi local --remove-orphans
	rm -rf jeu/.next jeu/playwright-report jeu/test-results
