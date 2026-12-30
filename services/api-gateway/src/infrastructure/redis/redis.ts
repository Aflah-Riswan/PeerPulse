import { Redis } from "ioredis";
import { env } from "../../config/env.js";

export const redisClient = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: 3
});

redisClient.on("connect", () => {
  console.log("API Gateway connected to Redis");
});

redisClient.on("error", (err) => {
  console.error("API Gateway Redis error:", err);
});
