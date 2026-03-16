import { WebSocket, WebSocketServer } from "ws";

function sendJson(ws, data) {
  if (ws.readyState !== WebSocket.OPEN) return;
  ws.send(JSON.stringify(data));
}

function broadcast(wss, data) {
  const message = JSON.stringify(data);
  wss.forEach((client) => {
    if (client.readyState !== WebSocket.OPEN) return;
    client.send(message);
  });
}

export function attachWebSocketServer(server) {
  const wss = new WebSocketServer({
    server,
    path: "/ws",
    maxPayload: 1024 * 1024,
  });

  wss.on("connection", (ws) => {
    sendJson(ws, { type: "welcome" });

    ws.on("message", (message) => {
      console.log("Received message:", message.toString());
    });

    ws.on("error", (error) => {
      console.error("WebSocket error:", error);
    });
  });

  function broadcastMatchCreated(match) {
    broadcast(wss, {
      type: "match_created",
      data: match,
    });
  }

  return { broadcastMatchCreated };
}
