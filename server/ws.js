const { WebSocketServer } = require("ws");

let wss = null;

function init(server) {
  wss = new WebSocketServer({ server });

  wss.on("connection", (socket) => {
    socket.on("error", (err) => console.error("[ws] client error:", err.message));
  });

  console.log("[ws] WebSocket server ready");
}

function broadcast(event, data) {
  if (!wss) return;
  const payload = JSON.stringify({ event, data, ts: Date.now() });
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(payload);
    }
  });
}

function clientCount() {
  return wss ? wss.clients.size : 0;
}

module.exports = { init, broadcast, clientCount };
