# Front-end — Lista de Tarefas

React 19 + TypeScript + Vite + Tailwind CSS.

## Rodar

```bash
cp .env.example .env
npm install
npm run dev
```

Variáveis: `VITE_API_URL` (base da API, `/api/v1`), `VITE_APP_NAME` (título da aba) e `API_PROXY_TARGET` (destino do proxy, padrão `http://127.0.0.1:8000`). No Docker, o `compose.yaml` define `http://backend:8000`.

## Telas

- `/login` — entrada
- `/register` — criação de conta
- `/tasks` — lista paginada de tarefas
- `/tasks/new` — nova tarefa
- `/tasks/:id/edit` — edição

## Sessão

A sessão fica em cookie HttpOnly definido pela API; o JavaScript não armazena nem lê o token. No boot, `GET /auth/me` restaura o usuário e, em respostas 401, o front tenta `POST /auth/refresh` uma vez antes de deslogar. O logout chama `POST /auth/logout`, que invalida o token e apaga o cookie.

## Scripts

- `npm run dev` — servidor de desenvolvimento
- `npm run build` — type-check + build de produção
- `npm run lint` — ESLint
