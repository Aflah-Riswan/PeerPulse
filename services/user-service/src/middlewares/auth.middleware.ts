import { NextFunction, Request, Response } from "express";
import { ITokenService } from "../services/interfaces/token.service.interface.js";
import { AppError } from "../errors/app-errors.js";
import { UserRole } from "../types/user.types.js";
import { ISessionRevocationService } from "../services/interfaces/session-revocation.service.interface.js";

export const createAuthenticateMiddleware = (
  tokenService: ITokenService,
  sessionRevocation: ISessionRevocationService
) => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new AppError("Authenticate required Please Login..", 401);
      }
      const token = authHeader.split(" ")[1];
      if (!token) {
        throw new AppError("Authentication required. Please log in", 401);
      }
      const payload = tokenService.verifyAccessToken(token);

      const revoked = await sessionRevocation.getRevocation(payload.userId);
      if (revoked) {
        throw new AppError(revoked.message, 401, true, revoked.code);
      }

      req.user = payload;
      next();
    } catch (error) {
      next(error);
    }
  };
};

export const authorize = (...allowedRoles: string[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new AppError("Authentication required. Please log in", 401);
    }
    if (!req.user.role || !allowedRoles.includes(req.user.role as UserRole)) {
      throw new AppError("You do not have permission to perform this action", 403);
    }
    next();
  };
};
