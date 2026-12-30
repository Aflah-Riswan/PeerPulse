import jwt from "jsonwebtoken";
import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import { AppError } from "../errors/app-error.js";
import { redisClient } from "../infrastructure/redis/redis.js";
import type { StoredRevocation, TokenPayload } from "../types/auth.types.js";

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError("Authentication required. Please log in", 401);
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      throw new AppError("Authentication required. Please log in", 401);
    }

    let payload: TokenPayload;
    try {
      payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as TokenPayload;
    } catch {
      throw new AppError("Invalid or expired access token", 401);
    }

    const rawRevocation = await redisClient.get(`auth:revoked:${payload.userId}`);
    if (rawRevocation) {
      try {
        const revoked = JSON.parse(rawRevocation) as StoredRevocation;
        throw new AppError(revoked.message, 401, revoked.code);
      } catch (err) {
        if (err instanceof AppError) throw err;
        throw new AppError("Session revoked. Please log in again", 401);
      }
    }

    req.user = payload;
    next();
  } catch (error) {
    next(error);
  }
};

export const authorize = (...allowedRoles: string[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError("Authentication required. Please log in", 401));
      return;
    }
    if (!req.user.role || !allowedRoles.includes(req.user.role)) {
      next(new AppError("You do not have permission to perform this action", 403));
      return;
    }
    next();
  };
};
