import { NextFunction, Request, Response } from "express";

export interface IAdminUserController {
  getAllUsers(req: Request, res: Response, next: NextFunction): Promise<void>;
  getUserById(req: Request, res: Response, next: NextFunction): Promise<void>;
  updateUser(req: Request, res: Response, next: NextFunction): Promise<void>;
  applyModerationAction(req: Request, res: Response, next: NextFunction): Promise<void>;
  getDashboard(req: Request, res: Response, next: NextFunction): Promise<void>;
  reviewCredential(req: Request, res: Response, next: NextFunction): Promise<void>;
  deleteUser(req: Request, res: Response, next: NextFunction): Promise<void>;
}
