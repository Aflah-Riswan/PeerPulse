import { CookieOptions } from "express";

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

export const REFRESH_COOKIE_NAME = "refreshToken";

export const REFRESH_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export const REFRESH_COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  secure: false,
  sameSite: "lax",
  path: "/"
};

export const AUTH_ERROR_CODES = {
  ACCOUNT_SUSPENDED: "ACCOUNT_SUSPENDED",
  ACCOUNT_BANNED: "ACCOUNT_BANNED",
  ACCOUNT_DELETED: "ACCOUNT_DELETED"
} as const;

export const FORCE_LOGOUT_CHANNEL = "auth:force-logout";
