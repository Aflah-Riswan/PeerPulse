import "dotenv/config";
import app from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase } from "./infrastructure/database/mongoose.js";
import {
  ensureUserSearchIndex,
  syncExistingUsersToSearchIndex
} from "./infrastructure/elasticsearch/elasticsearch.js";

const startServer = async (): Promise<void> => {
  await connectDatabase();
  await ensureUserSearchIndex();
  await syncExistingUsersToSearchIndex();
  app.listen(env.PORT, () => {
    console.log("server is running on the port  : ", env.PORT);
  });
};
startServer();
