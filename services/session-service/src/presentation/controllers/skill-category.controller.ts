import type { NextFunction, Request, Response } from "express";
import type { ICreateSkillCategoryUseCase } from "../../application/interfaces/use-cases/create-skill-category.use-case.interface.js";
import type { IDeleteSkillCategoryUseCase } from "../../application/interfaces/use-cases/delete-skill-category.use-case.interface.js";
import type { IGetSkillCategoriesUseCase } from "../../application/interfaces/use-cases/get-skill-categories.use-case.interface.js";
import type { IUpdateSkillCategoryUseCase } from "../../application/interfaces/use-cases/update-skill-category.use-case.interface.js";
import type {
  CreateSkillCategoryBody,
  UpdateSkillCategoryBody
} from "../../application/types/skill-category.types.js";
import { AppError } from "../../errors/app.error.js";
import type { ISkillCategoryController } from "../interfaces/skill-category.controller.interface.js";

export class SkillCategoryController implements ISkillCategoryController {
  constructor(
    private readonly getSkillCategoriesUseCase: IGetSkillCategoriesUseCase,
    private readonly createSkillCategoryUseCase: ICreateSkillCategoryUseCase,
    private readonly updateSkillCategoryUseCase: IUpdateSkillCategoryUseCase,
    private readonly deleteSkillCategoryUseCase: IDeleteSkillCategoryUseCase
  ) {}

  getActiveCategories = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const categories = await this.getSkillCategoriesUseCase.execute({
        includeInactive: false
      });
      res.status(200).json({
        success: true,
        message: "Categories fetched successfully",
        data: categories
      });
    } catch (error) {
      next(error);
    }
  };

  getAllCategories = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const categories = await this.getSkillCategoriesUseCase.execute({
        includeInactive: true
      });
      res.status(200).json({
        success: true,
        message: "All categories fetched successfully",
        data: categories
      });
    } catch (error) {
      next(error);
    }
  };

  createCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        throw new AppError("Authentication required. Please log in", 401);
      }

      const body = req.body as CreateSkillCategoryBody;
      const category = await this.createSkillCategoryUseCase.execute({
        name: body.name,
        description: body.description,
        userId,
        role: req.user?.role ?? "user"
      });

      res.status(201).json({
        success: true,
        message: "Category saved successfully",
        data: category
      });
    } catch (error) {
      next(error);
    }
  };

  updateCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validatedParams as { id: string };
      const body = req.body as UpdateSkillCategoryBody;
      const category = await this.updateSkillCategoryUseCase.execute({
        categoryId: id,
        ...body
      });

      res.status(200).json({
        success: true,
        message: "Category updated successfully",
        data: category
      });
    } catch (error) {
      next(error);
    }
  };

  deleteCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validatedParams as { id: string };
      const result = await this.deleteSkillCategoryUseCase.execute(id);

      res.status(200).json({
        success: true,
        message: "Category deleted successfully",
        data: result
      });
    } catch (error) {
      next(error);
    }
  };
}
