SHELL := /bin/bash
COMPOSE := docker compose
HOST_UID := $(shell id -u)
HOST_GID := $(shell id -g)
export HOST_UID HOST_GID

.DEFAULT_GOAL := help

.PHONY: help go install up down logs ps migrate seed fresh test lint build check sh sh-front psql reset

help: ## Lista os comandos disponíveis
	@awk 'BEGIN {FS = ":.*##"; print "Uso: make <comando>\n"} /^[a-zA-Z_-]+:.*##/ {printf "  \033[36m%-12s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

go: install ## Instala dependências, sobe tudo e migra o banco
	$(COMPOSE) up -d --wait --wait-timeout 120
	$(COMPOSE) exec -T backend php artisan migrate --seed --force
	@printf '\nPronto:\n\n  Front:  http://localhost:5173\n  API:    http://127.0.0.1:8000\n  Docs:   http://127.0.0.1:8000/docs\n\n  Login:  test@example.com / password\n\n  Logs:   make logs\n  Parar:  make down\n\n'

install: ## Instala .env, dependências e chaves (sem subir os serviços)
	@docker info >/dev/null 2>&1 || { echo "Docker não está rodando."; exit 1; }
	@test -f back-end/.env || cp back-end/.env.example back-end/.env
	@test -f front-end/.env || cp front-end/.env.example front-end/.env
	@# o front chama /api e o Vite proxya para a API (cookie same-origin)
	@sed -i 's|^VITE_API_URL=.*|VITE_API_URL="/api/v1"|' front-end/.env
	$(COMPOSE) build
	$(COMPOSE) run --rm --no-deps backend composer install --no-interaction --prefer-dist
	$(COMPOSE) run --rm --no-deps frontend npm install --no-audit --no-fund
	@grep -q '^APP_KEY=.' back-end/.env || $(COMPOSE) run --rm --no-deps backend php artisan key:generate --force
	@grep -q '^JWT_SECRET=.' back-end/.env || $(COMPOSE) run --rm --no-deps backend php artisan jwt:secret --force

up: ## Sobe os serviços
	$(COMPOSE) up -d --wait --wait-timeout 120

down: ## Para os serviços
	$(COMPOSE) down

logs: ## Acompanha os logs
	$(COMPOSE) logs -f --tail=100

ps: ## Mostra o status dos containers
	$(COMPOSE) ps

migrate: ## Roda as migrations
	$(COMPOSE) exec -T backend php artisan migrate --force

seed: ## Roda os seeders
	$(COMPOSE) exec -T backend php artisan db:seed --force

fresh: ## Recria o banco e roda os seeders (apaga os dados)
	$(COMPOSE) exec -T backend php artisan migrate:fresh --seed --force

test: ## Roda os testes do backend
	$(COMPOSE) run --rm --no-deps backend php artisan test

lint: ## Roda o ESLint do frontend
	$(COMPOSE) run --rm --no-deps frontend npm run lint

build: ## Gera o build de produção do frontend
	$(COMPOSE) run --rm --no-deps frontend npm run build

check: test lint build ## Testes, lint e build

sh: ## Abre um shell no backend
	$(COMPOSE) exec backend sh

sh-front: ## Abre um shell no frontend
	$(COMPOSE) exec frontend sh

psql: ## Abre o psql no banco
	$(COMPOSE) exec db sh -c 'psql -U "$$POSTGRES_USER" -d "$$POSTGRES_DB"'

reset: ## Remove containers e o volume do banco (com confirmação)
	@read -p "Isso apaga o banco de dados. Continuar? [s/N] " answer; [ "$$answer" = "s" ] || exit 1; $(COMPOSE) down -v --remove-orphans
