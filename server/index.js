const http = require("http");
const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const db = require("./db");
const ws = require("./ws");

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 4000;
const LISTEN_PATH = "/hook";

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(express.raw({ type: "*/*", limit: "2mb" }));

ws.init(server);

// ── REST API ──────────────────────────────────────────────────────────────────

app.get("/api/requests", (_req, res) => {
  res.json(db.listRequests());
});

app.get("/api/requests/:id", (req, res) => {
  const record = db.findRequest(req.params.id);
  if (!record) return res.status(404).json({ error: "Not found" });
  res.json(record);
});

app.delete("/api/requests", (_req, res) => {
  db.clearRequests();
  ws.broadcast("clear", {});
  res.json({ ok: true });
});

app.post("/api/requests/:id/replay", async (req, res) => {
  const record = db.findRequest(req.params.id);
  if (!record) return res.status(404).json({ error: "Not found" });

  const target = req.query.target;
  if (!target) return res.status(400).json({ error: "?target= required" });

  try {
    const { default: fetch } = await import("node-fetch");
    const response = await fetch(target, {
      method: record.method,
      headers: record.headers,
      body: record.method !== "GET" && record.body
        ? JSON.stringify(record.body)
        : undefined,
    });
    res.json({ status: response.status, ok: response.ok });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Webhook catch-all ─────────────────────────────────────────────────────────

app.all(`${LISTEN_PATH}/*`, captureRequest);
app.all(LISTEN_PATH, captureRequest);

function captureRequest(req, res) {
  let body = req.body;

  if (Buffer.isBuffer(body)) {
    try {
      body = JSON.parse(body.toString());
    } catch {
      body = body.toString();
    }
  }

  const record = {
    id: uuidv4(),
    method: req.method,
    path: req.path,
    headers: req.headers,
    body: body && Object.keys(body).length > 0 ? body : null,
    query: req.query,
    source_ip: req.ip || req.connection.remoteAddress,
    received_at: Date.now(),
  };

  db.saveRequest(record);
  ws.broadcast("request", record);

  console.log(
    `[hook] ${record.method} ${record.path} — ${ws.clientCount()} listener(s)`
  );

  res.status(200).json({ id: record.id, received: true });
}

// ── Boot ──────────────────────────────────────────────────────────────────────

server.listen(PORT, () => {
  console.log(`\nWebhook Inspector server running on http://localhost:${PORT}`);
  console.log(`Point your webhook provider to: http://localhost:${PORT}${LISTEN_PATH}\n`);
});
