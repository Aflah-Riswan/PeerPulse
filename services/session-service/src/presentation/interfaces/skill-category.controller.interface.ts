import type { NextFunction, Request, Response } from "express";

export interface ISkillCategoryController {
  getActiveCategories(req: Request, res: Response, next: NextFunction): Promise<void>;
  getAllCategories(req: Request, res: Response, next: NextFunction): Promise<void>;
  createCategory(req: Request, res: Response, next: NextFunction): Promise<void>;
  updateCategory(req: Request, res: Response, next: NextFunction): Promise<void>;
  deleteCategory(req: Request, res: Response, next: NextFunction): Promise<void>;
}
