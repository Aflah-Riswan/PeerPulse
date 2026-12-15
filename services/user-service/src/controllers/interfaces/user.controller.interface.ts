import { NextFunction, Request, Response } from "express";

export interface IUserController {
  getHome(req: Request, res: Response, next: NextFunction): Promise<void>;
  changePassword(req: Request, res: Response, next: NextFunction): Promise<void>;
  getUserProfile(req: Request, res: Response, next: NextFunction): Promise<void>;
  updateUserProfile(req: Request, res: Response, next: NextFunction): Promise<void>;
  uploadAvatar(req: Request, res: Response, next: NextFunction): Promise<void>;
  uploadCredentials(req: Request, res: Response, next: NextFunction): Promise<void>;
  deleteCredential(req: Request, res: Response, next: NextFunction): Promise<void>;
}
