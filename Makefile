# Case 39 : les commandes de tous les jours. `make` tout seul affiche l'aide.
# Sous Windows, lance-les depuis Git Bash.

PYTHON ?= python
NPM := npm --prefix jeu
COMPOSE := docker compose

.DEFAULT_GOAL := help
.PHONY: help install dev verifier fabriquer documents test e2e check up down logs reset

help: ## Cette aide
	@grep -hE '^[a-z0-9-]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*## "} {printf "  make %-10s %s\n", $$1, $$2}'

install: ## Installe le jeu et le navigateur des tests
	$(NPM) ci
	cd jeu && npx playwright install chromium

dev: ## Lance le jeu en developpement, sur http://localhost:3000
	$(NPM) run dev

verifier: ## L'affaire se resout-elle encore ?
	$(PYTHON) atelier/verifier.py

fabriquer: ## Refait le kit a imprimer (PDF) et la fiche de l'affaire
	$(PYTHON) atelier/fabriquer.py

documents: ## Refait les images des documents pour l'ecran
	$(PYTHON) atelier/documents_jeu.py

test: ## Les tests du jeu (il faut Python : ils comparent le moteur a l'atelier)
	$(NPM) test

e2e: ## Le test de bout en bout, dans un vrai navigateur
	$(NPM) run e2e

check: verifier ## Tout, comme la CI, avant de pousser
	$(NPM) run format:check
	$(NPM) run lint
	$(NPM) run typecheck
	$(NPM) test
	$(NPM) run build
	$(NPM) run e2e

up: ## Lance le jeu dans Docker, sur http://localhost:3000 (il faut un .env)
	$(COMPOSE) up --build -d

down: ## Arrete le conteneur
	$(COMPOSE) down

logs: ## Suit les logs du conteneur
	$(COMPOSE) logs -f

reset: ## Efface ce qui se refait : le build, les rapports de tests, le conteneur et son image
	-$(COMPOSE) down --rmi local --remove-orphans
	rm -rf jeu/.next jeu/playwright-report jeu/test-results
