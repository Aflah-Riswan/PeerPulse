import { rateLimit } from "express-rate-limit";
import type { Request } from "express";

export const globalRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req: Request) => req.path === "/health" || req.path === "/api/v1/auth/events",
  message: {
    success: false,
    message: "Too many requests, please try again later."
  }
});

export const authRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication requests, please wait a moment."
  }
});
