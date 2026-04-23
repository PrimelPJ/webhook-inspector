# Webhook Inspector

A local-first tool for capturing, inspecting, and replaying incoming HTTP webhooks in real time.

Point your webhook provider at `http://localhost:4000/hook`, open the UI, and watch requests arrive live — headers, body, query params, and all. No accounts, no data leaving your machine.

![Webhook Inspector UI](./docs/preview.png)

---

## Why

Debugging webhooks from Stripe, GitHub, or any other service usually means squinting at terminal logs or paying for a SaaS tool. This runs locally, persists requests across page refreshes, and gives you a proper JSON tree viewer to dig into payloads.

---

## Features

- **Real-time delivery** via WebSockets — requests appear in the UI as they arrive
- **Persistent history** — SQLite backed, survives server restarts (up to 200 requests)
- **JSON tree viewer** — collapsible nodes, colour-coded by type
- **One-click URL copy** — copy the hook URL straight from the header
- **Clear all** — wipe the request history in one click
- **Catch-all routing** — captures any method, any path under `/hook/*`

---

## Stack

| Layer | Tech |
|---|---|
| Server | Node.js, Express, `ws` |
| Persistence | SQLite via `better-sqlite3` |
| Client | React 18, Vite |
| Real-time | WebSocket (native browser API) |

---

## Getting started

**Prerequisites:** Node.js 18+

```bash
# Clone the repo
git clone https://github.com/yourusername/webhook-inspector.git
cd webhook-inspector

# Install and start the server
cd server
npm install
npm run dev

# In a separate terminal, start the client
cd ../client
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

Your webhook URL is:

```
http://localhost:4000/hook
```

Send a test request:

```bash
curl -X POST http://localhost:4000/hook \
  -H "Content-Type: application/json" \
  -d '{"event": "payment.succeeded", "amount": 4200, "currency": "usd"}'
```

---

## Docker

```bash
docker compose up
```

UI available at [http://localhost:5173](http://localhost:5173).

---

## API

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/requests` | List all captured requests |
| `GET` | `/api/requests/:id` | Get a single request by ID |
| `DELETE` | `/api/requests` | Clear all requests |
| `POST` | `/api/requests/:id/replay?target=<url>` | Replay a request to a target URL |

---

## Project structure

```
webhook-inspector/
├── server/
│   ├── index.js      # Express server + catch-all webhook handler
│   ├── db.js         # SQLite persistence layer
│   └── ws.js         # WebSocket broadcast manager
└── client/
    └── src/
        ├── App.jsx                       # Root — WS connection + state
        └── components/
            ├── Header.jsx                # Hook URL copy + live indicator
            ├── RequestList.jsx           # Sidebar request feed
            └── RequestDetail.jsx         # Tabbed detail panel + JSON tree
```

---

## License

MIT
