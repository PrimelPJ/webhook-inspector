const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(path.join(__dirname, "requests.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS requests (
    id TEXT PRIMARY KEY,
    method TEXT NOT NULL,
    path TEXT NOT NULL,
    headers TEXT NOT NULL,
    body TEXT,
    query TEXT,
    source_ip TEXT,
    received_at INTEGER NOT NULL
  );
`);

const insert = db.prepare(`
  INSERT INTO requests (id, method, path, headers, body, query, source_ip, received_at)
  VALUES (@id, @method, @path, @headers, @body, @query, @source_ip, @received_at)
`);

const getAll = db.prepare(
  "SELECT * FROM requests ORDER BY received_at DESC LIMIT 200"
);

const getById = db.prepare("SELECT * FROM requests WHERE id = ?");

const deleteAll = db.prepare("DELETE FROM requests");

function saveRequest(req) {
  const row = {
    id: req.id,
    method: req.method,
    path: req.path,
    headers: JSON.stringify(req.headers),
    body: req.body != null ? JSON.stringify(req.body) : null,
    query: JSON.stringify(req.query),
    source_ip: req.source_ip,
    received_at: req.received_at,
  };
  insert.run(row);
  return row;
}

function listRequests() {
  return getAll.all().map(deserialize);
}

function findRequest(id) {
  const row = getById.get(id);
  return row ? deserialize(row) : null;
}

function clearRequests() {
  deleteAll.run();
}

function deserialize(row) {
  return {
    ...row,
    headers: JSON.parse(row.headers),
    body: row.body ? JSON.parse(row.body) : null,
    query: JSON.parse(row.query),
  };
}

module.exports = { saveRequest, listRequests, findRequest, clearRequests };
