const PORT = process.env.PORT;
const MONGO_URL = process.env.MONGO_URL;
const BCRYPT_SALT_ROUNDS = process.env.BCRYPT_SALT_ROUNDS;
const REDIS_URL = process.env.REDIS_URL;
export const env = {
  PORT: Number(PORT),
  MONGO_URL,
  BCRYPT_SALT_ROUNDS: Number(BCRYPT_SALT_ROUNDS),
  REDIS_URL: String(REDIS_URL),
  NOTIFICATION_SERVICE_URL : String(process.env.NOTIFICATION_SERVICE_URL),
  JWT_ACCESS_SECRET : String(process.env.JWT_ACCESS_SECRET),
  JWT_REFRESH_SECRET : String(process.env.JWT_REFRESH_SECRET),
  JWT_ACCESS_EXPIRES_IN : String(process.env.JWT_ACCESS_EXPIRES_IN),
  JWT_REFRESH_EXPIRES_IN : String(process.env.JWT_REFRESH_EXPIRES_IN)
};
