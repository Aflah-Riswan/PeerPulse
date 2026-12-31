import type { NextFunction, Request, Response } from "express";

export interface ISkillListingController {
  createLearningRequest(req: Request, res: Response, next: NextFunction): Promise<void>;
  createTeachingRequest(req: Request, res: Response, next: NextFunction): Promise<void>;
  getSkillListings(req: Request, res: Response, next: NextFunction): Promise<void>;
  getSkillListingById(req: Request, res: Response, next: NextFunction): Promise<void>;
}
