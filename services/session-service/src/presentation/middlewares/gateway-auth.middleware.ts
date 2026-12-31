import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../errors/app.error.js";
import { env } from "../../infrastructure/config/env.js";

export const authenticateGatewayUser = (req: Request, _res: Response, next: NextFunction): void => {
  if (env.GATEWAY_INTERNAL_SECRET) {
    const gatewaySecret = req.headers["x-gateway-secret"];
    if (gatewaySecret !== env.GATEWAY_INTERNAL_SECRET) {
      next(new AppError("Unauthorized direct service access", 401));
      return;
    }
  }

  const userId = req.headers["x-user-id"];
  const email = req.headers["x-user-email"];
  const role = req.headers["x-user-role"];

  if (typeof userId !== "string" || !userId.trim()) {
    next(new AppError("Authentication required. Please log in", 401));
    return;
  }

  req.user = {
    userId: userId.trim(),
    email: typeof email === "string" ? email.trim() : "",
    role: typeof role === "string" ? role.trim() : undefined
  };

  next();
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
