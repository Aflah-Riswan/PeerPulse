import "dotenv/config";

export const env = {
  PORT: Number(process.env.PORT || 8000),
  NODE_ENV: process.env.NODE_ENV ?? "development",
  CORS_ORIGIN: (process.env.CORS_ORIGIN ?? "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  JWT_ACCESS_SECRET: String(process.env.JWT_ACCESS_SECRET ?? ""),
  REDIS_URL: String(process.env.REDIS_URL ?? "redis://localhost:6379"),
  GATEWAY_INTERNAL_SECRET: process.env.GATEWAY_INTERNAL_SECRET ?? "",
  USER_SERVICE_URL: (process.env.USER_SERVICE_URL ?? "http://localhost:5000").replace(/\/+$/, ""),
  SESSION_SERVICE_URL: (process.env.SESSION_SERVICE_URL ?? "").replace(/\/+$/, ""),
  CHAT_SERVICE_URL: (process.env.CHAT_SERVICE_URL ?? "").replace(/\/+$/, ""),
  CIRCLE_SERVICE_URL: (process.env.CIRCLE_SERVICE_URL ?? "").replace(/\/+$/, ""),
  PROXY_TIMEOUT_MS: Number(process.env.PROXY_TIMEOUT_MS || 30000)
};
