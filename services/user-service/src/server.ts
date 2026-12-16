import "dotenv/config";
import app from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase } from "./infrastructure/database/mongoose.js";
import { ensureUserSearchIndex } from "./infrastructure/elasticsearch/elasticsearch.js";
import { redisSubscriber } from "./infrastructure/redis/redis.js";
import { startForceLogoutSubscriber } from "./services/implements/session-revocation.service.js";

const startServer = async (): Promise<void> => {
  await connectDatabase();
  await ensureUserSearchIndex();
  await startForceLogoutSubscriber(redisSubscriber);
  app.listen(env.PORT, () => {
    console.log("server is running on the port  : ", env.PORT);
  });
};
startServer();
