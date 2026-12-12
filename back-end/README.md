# Lista de Tarefas — API

API REST em Laravel 13 com autenticação JWT e documentação OpenAPI.

## Stack

- PHP 8.3+ / Laravel 13
- PostgreSQL
- JWT (`php-open-source-saver/jwt-auth`)
- OpenAPI via Scramble (`/docs`)

## Requisitos

- PHP 8.3+, Composer e PostgreSQL

## Instalação

```bash
composer install
cp .env.example .env
```

Crie o banco `Laravel_api_starter_kit_db` e ajuste `DB_*` no `.env`. Depois:

```bash
php artisan key:generate
php artisan jwt:secret
php artisan migrate --seed
php artisan serve
```

API em `http://127.0.0.1:8000`. Os comandos `key:generate` e `jwt:secret` preenchem `APP_KEY` e `JWT_SECRET`.

Atalhos:

- `composer run setup` — instala, gera chaves e migra (não roda seed; use `php artisan db:seed` depois).
- `composer run dev` — sobe `serve`, `queue:listen` e `pail` juntos.

## Usuário de teste

Após `migrate --seed`:

- **E-mail:** `test@example.com`
- **Senha:** `password`

## Autenticação

Login (o `curl` grava o cookie):

```bash
curl -c cookies.txt -X POST http://127.0.0.1:8000/api/v1/auth/login \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"email":"test@example.com","password":"password"}'
```

Resposta:

```json
{
  "user": { "id": 1, "name": "Test User", "email": "test@example.com" }
}
```

O token vai no cookie `token`, com `HttpOnly`, `SameSite=Lax` e `Path=/`; o JavaScript não consegue lê-lo. Em produção (HTTPS), defina `SESSION_SECURE_COOKIE=true` para marcar o cookie como `Secure`.

Rotas protegidas usam o cookie:

```bash
curl -b cookies.txt http://127.0.0.1:8000/api/v1/auth/me \
  -H 'Accept: application/json'
```

O header `Authorization: Bearer <token>` continua aceito para clientes sem cookie jar; o token é o valor do `Set-Cookie` do login.

O JWT expira em 60 minutos (`JWT_TTL`). Em 401, chame `POST /api/v1/auth/refresh` para renovar; o cookie dura a janela de refresh de 14 dias (`JWT_REFRESH_TTL`) e o refresh invalida o token anterior (blacklist).

| Método | Rota                    | Auth | Descrição                      |
| ------ | ----------------------- | ---- | ------------------------------ |
| POST   | `/api/v1/auth/register` | não  | Cria usuário (201) e cookie    |
| POST   | `/api/v1/auth/login`    | não  | Autentica e grava o cookie     |
| POST   | `/api/v1/auth/refresh`  | sim  | Renova o cookie                |
| GET    | `/api/v1/auth/me`       | sim  | Usuário autenticado            |
| POST   | `/api/v1/auth/logout`   | sim  | Invalida o token e apaga o cookie |

## Tarefas

Todas exigem o cookie de sessão (ou `Authorization: Bearer <token>`).

| Método | Rota                 | Descrição                      |
| ------ | -------------------- | ------------------------------ |
| GET    | `/api/v1/tasks`      | Lista paginada (10 por página) |
| POST   | `/api/v1/tasks`      | Cria tarefa (201)              |
| GET    | `/api/v1/tasks/{id}` | Detalha uma tarefa             |
| PUT    | `/api/v1/tasks/{id}` | Atualiza (também aceita PATCH) |
| DELETE | `/api/v1/tasks/{id}` | Remove                         |

Campos: `title` (obrigatório, máx. 200), `description`, `status` (`pending`, `in_progress`, `completed`), `priority` (inteiro ≥ 0) e `due_date` (data). Na criação, `title`, `status` e `priority` são obrigatórios; na atualização, todos são opcionais. `position` é atribuído automaticamente na criação (última posição + 1) e retornado nas respostas; a lista é ordenada por ele.

## Erros

- `401` — token ausente/inválido ou credenciais erradas
- `403` — tarefa de outro usuário
- `404` — recurso não encontrado
- `422` — validação: `{ "message": "...", "errors": { "campo": ["..."] } }`

## Documentação

- `GET /docs` — interface do Scramble
- `GET /docs.json` — especificação OpenAPI
- `GET /` e `GET /api` — metadados da API
- `GET /up` — health check

## Front-end

O front espera a API em `http://127.0.0.1:8000/api/v1` (`VITE_API_URL`). O CORS libera `http://localhost:5173` por padrão; ajuste `CORS_ALLOWED_ORIGINS` se usar outra porta/origem.

## Testes

```bash
php artisan test   # PHPUnit com SQLite em memória
```
