import "dotenv/config";
import express from "express";
import http from "http";
import { matcheRouter } from "./src/routes/match.route.js";
import { commentaryRouter } from "./src/routes/commentary.route.js";
import { attachWebSocketServer } from "./src/ws/server.js";
import { securityMiddleware } from "./src/arcjet.js";

const PORT = Number(process.env.PORT || 8000);
const HOST = process.env.HOST || "localhost";

const app = express();
const server = http.createServer(app);

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Welcome to the Sportz API!" });
});

app.use(securityMiddleware());

app.use("/matches", matcheRouter);
app.use("/matches/:id/commentary", commentaryRouter);

const { broadcastMatchCreated, broadcastCommentary } = attachWebSocketServer(server);
app.locals.broadcastMatchCreated = broadcastMatchCreated;
app.locals.broadcastCommentary = broadcastCommentary;

server.listen(PORT, HOST, () => {
  const baseUrl = `http://${HOST}:${PORT}`;
  console.log(`Server is running at ${baseUrl}`);
  console.log(`Websocket server is running on ${baseUrl.replace("http", "ws")}/ws`);
});

