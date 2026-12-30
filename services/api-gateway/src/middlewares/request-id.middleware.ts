import crypto from "crypto";
import type { NextFunction, Request, Response } from "express";

const INTERNAL_IDENTITY_HEADERS = [
  "x-user-id",
  "x-user-email",
  "x-user-role",
  "x-gateway-secret"
] as const;

export const requestContextMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  for (const header of INTERNAL_IDENTITY_HEADERS) {
    delete req.headers[header];
  }

  const incomingId = req.headers["x-request-id"];
  const requestId =
    typeof incomingId === "string" && incomingId.trim() ? incomingId.trim() : crypto.randomUUID();

  req.requestId = requestId;
  req.headers["x-request-id"] = requestId;
  res.setHeader("x-request-id", requestId);
  next();
};
