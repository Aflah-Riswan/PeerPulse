import type { NextFunction, Request, Response } from "express";
import type { ICreateLearningRequestUseCase } from "../../application/interfaces/use-cases/create-learning-request.use-case.interface.js";
import type { ICreateTeachingRequestUseCase } from "../../application/interfaces/use-cases/create-teaching-request.use-case.interface.js";
import type {
  CreateSkillListingBody,
  CreateSkillListingInput,
  SkillListingDetails
} from "../../application/types/skill-listing.types.js";
import { AppError } from "../../errors/app.error.js";
import type { ISkillListingController } from "../interfaces/skill-listing.controller.interface.js";

export class SkillListingController implements ISkillListingController {
  constructor(
    private readonly createLearningRequestUseCase: ICreateLearningRequestUseCase,
    private readonly createTeachingRequestUseCase: ICreateTeachingRequestUseCase
  ) {}

  private buildInput(req: Request): CreateSkillListingInput {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError("Authentication required. Please log in", 401);
    }

    const body = req.body as CreateSkillListingBody;
    return {
      ...body,
      userId
    };
  }

  private async handleCreate(
    req: Request,
    res: Response,
    next: NextFunction,
    execute: (input: CreateSkillListingInput) => Promise<SkillListingDetails>,
    successMessage: string
  ): Promise<void> {
    try {
      const listing = await execute(this.buildInput(req));
      res.status(201).json({
        success: true,
        message: successMessage,
        data: listing
      });
    } catch (error) {
      next(error);
    }
  }

  createLearningRequest = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    await this.handleCreate(
      req,
      res,
      next,
      (input) => this.createLearningRequestUseCase.execute(input),
      "Learning request created successfully"
    );
  };

  createTeachingRequest = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    await this.handleCreate(
      req,
      res,
      next,
      (input) => this.createTeachingRequestUseCase.execute(input),
      "Teaching request created successfully"
    );
  };
}
