# API Key Manager

Self-hosted API key **metadata** manager built on Fresh 2 (Vite + Tailwind v4 + Deno KV). Track expirations, get console/email alerts, and manage rotation across services. Actual secrets stay in your vault — this only stores metadata.

## Features

- Metadata CRUD: service, owner, expiration date, last-rotated date
- Color-coded expiration status (OK / due soon / expiring soon / expired)
- Dashboard alerts banner for keys expiring within 7 days
- Background scheduler runs hourly + on startup
- Dark / light mode toggle (persisted in localStorage)
- Deno KV (SQLite-backed) storage, no external DB
- Docker / docker-compose deployment

## Quick start

Requires [Deno 2.x](https://deno.land/).

```bash
cp .env.example .env
deno task dev      # http://localhost:3000 (Vite dev server)
```

Production:

```bash
deno task build    # writes _fresh/server.js
deno task start    # serves on :8000 by default
```

## Docker

```bash
cp .env.example .env
docker compose up -d --build
# http://localhost:3000
```

## Configuration (`.env`)

```env
KV_PATH=./data/kv
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
FROM_EMAIL=noreply@apikeys.local
TO_EMAIL=admin@example.com
```

Email sending currently logs to console. Swap `utils/email.ts` for a real SMTP client (e.g. `denomailer`) to send for real.

## Layout

```
routes/
  _app.tsx              # HTML shell + dark-mode bootstrap
  index.tsx             # Dashboard page (SSR)
  api/
    keys.ts             # GET list / POST create
    keys/[id].ts        # GET / PUT / DELETE
islands/
  Dashboard.tsx         # Interactive key management
  ThemeToggle.tsx       # Light/dark switch
utils/
  db.ts                 # Deno KV CRUD + getExpiringKeys
  email.ts              # SMTP config + alert formatter
  scheduler.ts          # Hourly expiration check
assets/styles.css       # Tailwind v4 entry
main.ts                 # App entry — bootstraps scheduler
```

## API

- `GET /api/keys` — list
- `POST /api/keys` — create `{ serviceName, owner, expirationDate, lastRotatedDate }`
- `GET /api/keys/:id`
- `PUT /api/keys/:id`
- `DELETE /api/keys/:id`
