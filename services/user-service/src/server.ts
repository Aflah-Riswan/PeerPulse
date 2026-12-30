import "dotenv/config";
import app from "./app.js";
import { userGrpcServer } from "./container/user-grpc.container.js";
import { env } from "./config/env.js";
import { connectDatabase } from "./infrastructure/database/mongoose.js";
import { ensureUserSearchIndex } from "./infrastructure/elasticsearch/elasticsearch.js";
import { closeRabbitMQ, connectRabbitMQ } from "./infrastructure/rabbitmq/rabbitmq.js";
import { disconnectRedis, redisSubscriber } from "./infrastructure/redis/redis.js";
import { startForceLogoutSubscriber } from "./infrastructure/redis/force-logout.subscriber.js";
import { sseClientRegistry } from "./services/implements/sse-client-registry.service.js";

const startServer = async (): Promise<void> => {
  await connectDatabase();
  await ensureUserSearchIndex();
  await connectRabbitMQ().catch((err) => {
    console.warn("Initial RabbitMQ connection failed (will retry on demand):", err);
  });
  await startForceLogoutSubscriber(redisSubscriber, sseClientRegistry);
  await userGrpcServer.start();

  const server = app.listen(env.PORT, () => {
    console.log("server is running on the port  : ", env.PORT);
  });

  const shutdown = async (): Promise<void> => {
    server.close();
    await Promise.all([
      userGrpcServer.stop().catch(() => {}),
      closeRabbitMQ(),
      disconnectRedis().catch(() => {})
    ]);
    process.exit(0);
  };

  process.on("SIGINT", () => void shutdown());
  process.on("SIGTERM", () => void shutdown());
};

startServer();
