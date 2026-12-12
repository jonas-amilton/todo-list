# Lista de Tarefas

Aplicação full stack de lista de tarefas: SPA em React e API REST em Laravel com autenticação JWT em cookie HttpOnly.

## Estrutura

- [`back-end/`](back-end/README.md) — API Laravel 13, JWT e PostgreSQL.
- [`front-end/`](front-end/README.md) — SPA React 19 + TypeScript + Vite.

## Como rodar

Requisito: Docker com Docker Compose.

```bash
make go
```

O comando instala as dependências, sobe API, SPA e PostgreSQL, aplica as migrations e cria o usuário de teste. O front chama `/api/v1` na mesma origem (o Vite faz proxy para a API) e a sessão fica em cookie HttpOnly.

- Front: `http://localhost:5173`
- API: `http://127.0.0.1:8000`
- Docs: `http://127.0.0.1:8000/docs`
- Login: `test@example.com` / `password`

`make help` lista os demais comandos (`logs`, `test`, `migrate`, `sh`, `psql` etc.). Use `make down` para parar os containers e `make reset` para remover também o volume do banco.

### Alternativa manual

1. Suba o back-end seguindo [`back-end/README.md`](back-end/README.md).
2. Suba o front-end seguindo [`front-end/README.md`](front-end/README.md).

O front roda em `http://localhost:5173`, chama `/api/v1` na mesma origem e o Vite faz proxy para `API_PROXY_TARGET` (padrão `http://127.0.0.1:8000`).

## Documentação

- API: `http://127.0.0.1:8000/docs`
- Back-end: [`back-end/README.md`](back-end/README.md)
- Front-end: [`front-end/README.md`](front-end/README.md)
