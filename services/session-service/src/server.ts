import app from "./app.js";
import { sessionGrpcServer, userGrpcClient } from "./container/session.container.js";
import { env } from "./infrastructure/config/env.js";
import { connectDatabase, disconnectDatabase } from "./infrastructure/database/prisma.js";

const startServer = async (): Promise<void> => {
  await connectDatabase();
  await sessionGrpcServer.start();

  const server = app.listen(env.PORT, () => {
    console.log(`Session service running on port ${env.PORT}`);
  });

  const shutdown = async (): Promise<void> => {
    console.log("Shutting down session service...");
    server.close();
    userGrpcClient.close();
    await Promise.all([
      sessionGrpcServer.stop().catch(() => {}),
      disconnectDatabase().catch(() => {})
    ]);
    process.exit(0);
  };

  process.on("SIGINT", () => void shutdown());
  process.on("SIGTERM", () => void shutdown());
};

void startServer();
