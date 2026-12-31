import "dotenv/config";

export const env = {
  PORT: Number(process.env.PORT || 5001),
  GRPC_PORT: Number(process.env.GRPC_PORT || 50052),
  DATABASE_URL: String(
    process.env.DATABASE_URL ??
      "postgresql://peerpulse:peerpulse@localhost:5432/peerpulse_session_service?schema=public"
  ),
  GATEWAY_INTERNAL_SECRET: process.env.GATEWAY_INTERNAL_SECRET ?? "",
  USER_SERVICE_GRPC_URL: String(process.env.USER_SERVICE_GRPC_URL ?? "127.0.0.1:50051"),
  GRPC_TIMEOUT_MS: Number(process.env.GRPC_TIMEOUT_MS || 5000),
  ELASTICSEARCH_URL: String(process.env.ELASTICSEARCH_URL ?? "http://localhost:9200")
};
