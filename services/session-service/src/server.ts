import { createServer } from "node:http";
import app from "./app.js";
import {
  joinLiveRoomUseCase,
  skillListingRepository,
  userGrpcClient
} from "./container/session.container.js";
import { env } from "./infrastructure/config/env.js";
import { connectDatabase, disconnectDatabase } from "./infrastructure/database/prisma.js";
import {
  ensureSkillListingsIndex,
  esClient,
  syncExistingListingsToSearchIndex
} from "./infrastructure/elasticsearch/elasticsearch.js";
import { attachLiveRoomSocketServer } from "./infrastructure/websocket/live-room.socket.js";

const initializeElasticsearch = async (): Promise<void> => {
  try {
    await ensureSkillListingsIndex();
    await syncExistingListingsToSearchIndex(skillListingRepository);
  } catch (error) {
    console.warn("Elasticsearch startup sync skipped (will fall back to PostgreSQL):", error);
  }
};

const startServer = async (): Promise<void> => {
  await connectDatabase();
  await initializeElasticsearch();

  const httpServer = createServer(app);
  const io = attachLiveRoomSocketServer(httpServer, joinLiveRoomUseCase, userGrpcClient);

  httpServer.listen(env.PORT, () => {
    console.log(`Session service running on port ${env.PORT}`);
  });

  const shutdown = async (): Promise<void> => {
    console.log("Shutting down session service...");
    await io.close();
    httpServer.close();
    userGrpcClient.close();
    await esClient.close().catch(() => {});
    await disconnectDatabase().catch(() => {});
    process.exit(0);
  };

  process.on("SIGINT", () => void shutdown());
  process.on("SIGTERM", () => void shutdown());
};

void startServer();
