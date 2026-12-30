const PORT = process.env.PORT;
const MONGO_URL = process.env.MONGO_URL;
const BCRYPT_SALT_ROUNDS = process.env.BCRYPT_SALT_ROUNDS;
const REDIS_URL = process.env.REDIS_URL;
export const env = {
  PORT: Number(PORT),
  GRPC_PORT: Number(process.env.GRPC_PORT || 50051),
  MONGO_URL,
  BCRYPT_SALT_ROUNDS: Number(BCRYPT_SALT_ROUNDS),
  REDIS_URL: String(REDIS_URL),
  NOTIFICATION_SERVICE_URL: String(process.env.NOTIFICATION_SERVICE_URL ?? ""),
  RABBITMQ_URL: String(process.env.RABBITMQ_URL ?? "amqp://localhost:5672"),
  RABBITMQ_OTP_QUEUE: String(process.env.RABBITMQ_OTP_QUEUE ?? "notification.send_otp_email.rpc"),
  RABBITMQ_RPC_TIMEOUT_MS: Number(process.env.RABBITMQ_RPC_TIMEOUT_MS || 10000),
  JWT_ACCESS_SECRET: String(process.env.JWT_ACCESS_SECRET),
  JWT_REFRESH_SECRET: String(process.env.JWT_REFRESH_SECRET),
  JWT_ACCESS_EXPIRES_IN: String(process.env.JWT_ACCESS_EXPIRES_IN),
  JWT_REFRESH_EXPIRES_IN: String(process.env.JWT_REFRESH_EXPIRES_IN),
  ELASTICSEARCH_URL: String(process.env.ELASTICSEARCH_URL),
  AWS_REGION: process.env.AWS_REGION ?? "",
  AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID ?? "",
  AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY ?? "",
  AWS_S3_BUCKET_NAME: process.env.AWS_S3_BUCKET_NAME ?? "",
  AWS_S3_PUBLIC_BASE_URL: process.env.AWS_S3_PUBLIC_BASE_URL ?? ""
};
