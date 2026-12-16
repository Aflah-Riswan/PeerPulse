import { Redis } from "ioredis";
import { env } from "../../config/env.js";

export const redisClient = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: 3
});

export const redisSubscriber = redisClient.duplicate();

redisClient.on("connect", () => {
  console.log(" connecte to redis");
});
redisClient.on("error", (err) => {
  console.error("Error found in redis connecting : ", err);
});
redisSubscriber.on("error", (err) => {
  console.error("Error found in redis subscriber : ", err);
});

export const disconnectRedis = async (): Promise<void> => {
  await Promise.all([redisClient.quit(), redisSubscriber.quit()]);
};
