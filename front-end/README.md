# Front-end — Lista de Tarefas

React 19 + TypeScript + Vite + Tailwind CSS.

## Rodar

```bash
cp .env.example .env
npm install
npm run dev
```

Variáveis: `VITE_API_URL` (base da API) e `VITE_APP_NAME` (título da aba).

## Telas

- `/login` — entrada
- `/register` — criação de conta
- `/tasks` — lista paginada de tarefas
- `/tasks/new` — nova tarefa
- `/tasks/:id/edit` — edição

## Sessão

O token JWT fica em `localStorage`. No reload, `GET /auth/me` restaura o usuário; em respostas 401, o front tenta `POST /auth/refresh` uma vez antes de deslogar. O logout chama `POST /auth/logout`.

## Scripts

- `npm run dev` — servidor de desenvolvimento
- `npm run build` — type-check + build de produção
- `npm run lint` — ESLint
