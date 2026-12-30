import http from "http";
import { Socket } from "net";
import app from "./app.js";
import { env } from "./config/env.js";
import { redisClient } from "./infrastructure/redis/redis.js";
import { chatServiceProxy, sessionServiceProxy } from "./routes/gateway.routes.js";

const server = http.createServer(app);

server.on("upgrade", (req, socket, head) => {
  if (!(socket instanceof Socket)) {
    socket.destroy();
    return;
  }

  const url = req.url ?? "";
  if (url.startsWith("/api/v1/chats") && chatServiceProxy.upgrade) {
    chatServiceProxy.upgrade(req, socket, head);
    return;
  }
  if (url.startsWith("/api/v1/sessions") && sessionServiceProxy.upgrade) {
    sessionServiceProxy.upgrade(req, socket, head);
    return;
  }
  socket.destroy();
});

server.listen(env.PORT, () => {
  console.log(`API Gateway running on port ${env.PORT}`);
});

const shutdown = async (): Promise<void> => {
  console.log("Shutting down API Gateway...");
  server.close();
  await redisClient.quit().catch(() => {});
  process.exit(0);
};

process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());
