import type { NextFunction, Request, Response } from "express";

export interface ISessionBookingController {
  bookSession(req: Request, res: Response, next: NextFunction): Promise<void>;
  offerToTeach(req: Request, res: Response, next: NextFunction): Promise<void>;
  acceptSession(req: Request, res: Response, next: NextFunction): Promise<void>;
  rejectSession(req: Request, res: Response, next: NextFunction): Promise<void>;
  cancelSession(req: Request, res: Response, next: NextFunction): Promise<void>;
  reactivateSession(req: Request, res: Response, next: NextFunction): Promise<void>;
  completeSession(req: Request, res: Response, next: NextFunction): Promise<void>;
  updateSessionNotes(req: Request, res: Response, next: NextFunction): Promise<void>;
  submitReview(req: Request, res: Response, next: NextFunction): Promise<void>;
  reportSessionAbuse(req: Request, res: Response, next: NextFunction): Promise<void>;
  assignAiInterview(req: Request, res: Response, next: NextFunction): Promise<void>;
  getLiveRoomDetails(req: Request, res: Response, next: NextFunction): Promise<void>;
  joinLiveRoom(req: Request, res: Response, next: NextFunction): Promise<void>;
}
