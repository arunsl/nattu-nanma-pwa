# NaattuNanma server

Small Node.js service: WhatsApp reverse-OTP sign-in, roles, shared stock and order transactions.
No npm dependencies. Needs **Node 22.5 or newer** (uses the built-in `node:sqlite`).

```
cp .env.example .env     # fill in, then export the variables (or use your host's settings page)
npm start                # listens on PORT (default 8787)
npm test                 # 50 tests, in-memory database, WhatsApp stubbed
```

Endpoints: `GET /health`, `POST /auth/start`, `POST /auth/status`, `GET|POST /webhooks/whatsapp`, `GET /me`,
`GET /admin/users`, `POST /admin/roles`, `POST /admin/roles/revoke`, `POST /markets/:date/publish`,
`GET|POST /markets/:date/stock`, `POST /orders`, `GET /orders?since=&date=&scope=`, `POST /orders/:id/action`.

`GET /orders` returns only the caller's own orders unless `scope=all` is given **and** the caller is an organizer or admin;
`date` (a market day, `yyyy-mm-dd`) then narrows that list to one market.

Back up the single database file (`DB_PATH`). It is SQLite in WAL mode, so copy it with `sqlite3 file ".backup out.db"` or while the server is stopped.
Run one instance only (the sign-in rate limit is kept in memory and SQLite is a single-writer file).
