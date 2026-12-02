export const AUTH_CONSTANTS = {
  SALT_ROUNDS: 12,
  OTP_TTL_SECONDS: 5 * 60,
  OTP_COOLDOWN_SECONDS: 60,
  EMAIL_VERIFIED_TTL_SECONDS: 15 * 60,
  MAX_OTP_ATEEMPTS: 5
};

export const USER_ROLES = {
  USER: "user",
  ADMIN: "admin"
} as const;
