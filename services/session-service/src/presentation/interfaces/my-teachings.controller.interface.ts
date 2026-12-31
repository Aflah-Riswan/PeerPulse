import type { NextFunction, Request, Response } from "express";

export interface IMyTeachingsController {
  getSummary(req: Request, res: Response, next: NextFunction): Promise<void>;
  getUpcomingClasses(req: Request, res: Response, next: NextFunction): Promise<void>;
  getStudentRequests(req: Request, res: Response, next: NextFunction): Promise<void>;
  getSentOffers(req: Request, res: Response, next: NextFunction): Promise<void>;
  getPastSessions(req: Request, res: Response, next: NextFunction): Promise<void>;
  getMyOffers(req: Request, res: Response, next: NextFunction): Promise<void>;
  updateOffer(req: Request, res: Response, next: NextFunction): Promise<void>;
  deleteOffer(req: Request, res: Response, next: NextFunction): Promise<void>;
  getAppreciations(req: Request, res: Response, next: NextFunction): Promise<void>;
}
