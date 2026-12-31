import type { NextFunction, Request, Response } from "express";

export interface IMyLearningsController {
  getSummary(req: Request, res: Response, next: NextFunction): Promise<void>;
  getUpcomingClasses(req: Request, res: Response, next: NextFunction): Promise<void>;
  getMentorOffers(req: Request, res: Response, next: NextFunction): Promise<void>;
  getPastSessions(req: Request, res: Response, next: NextFunction): Promise<void>;
  getActiveRequests(req: Request, res: Response, next: NextFunction): Promise<void>;
  updateRequest(req: Request, res: Response, next: NextFunction): Promise<void>;
  deleteRequest(req: Request, res: Response, next: NextFunction): Promise<void>;
  getFavoriteMentors(req: Request, res: Response, next: NextFunction): Promise<void>;
}
