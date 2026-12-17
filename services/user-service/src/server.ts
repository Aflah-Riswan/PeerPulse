import "dotenv/config";
import app from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase } from "./infrastructure/database/mongoose.js";
import { ensureUserSearchIndex } from "./infrastructure/elasticsearch/elasticsearch.js";
import { redisSubscriber } from "./infrastructure/redis/redis.js";
import { startForceLogoutSubscriber } from "./infrastructure/redis/force-logout.subscriber.js";
import { sseClientRegistry } from "./services/implements/sse-client-registry.service.js";

const startServer = async (): Promise<void> => {
  await connectDatabase();
  await ensureUserSearchIndex();
  await startForceLogoutSubscriber(redisSubscriber, sseClientRegistry);
  app.listen(env.PORT, () => {
    console.log("server is running on the port  : ", env.PORT);
  });
};
startServer();
