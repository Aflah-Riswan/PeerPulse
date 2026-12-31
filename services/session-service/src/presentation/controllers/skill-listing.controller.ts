import type { NextFunction, Request, Response } from "express";
import type { ICreateLearningRequestUseCase } from "../../application/interfaces/use-cases/create-learning-request.use-case.interface.js";
import type { ICreateTeachingRequestUseCase } from "../../application/interfaces/use-cases/create-teaching-request.use-case.interface.js";
import type { IGetSkillListingByIdUseCase } from "../../application/interfaces/use-cases/get-skill-listing-by-id.use-case.interface.js";
import type { IGetSkillListingsUseCase } from "../../application/interfaces/use-cases/get-skill-listings.use-case.interface.js";
import type {
  CreateSkillListingBody,
  CreateSkillListingInput,
  GetSkillListingsInput,
  SkillListingDetails
} from "../../application/types/skill-listing.types.js";
import { AppError } from "../../errors/app.error.js";
import type { ISkillListingController } from "../interfaces/skill-listing.controller.interface.js";

export class SkillListingController implements ISkillListingController {
  constructor(
    private readonly createLearningRequestUseCase: ICreateLearningRequestUseCase,
    private readonly createTeachingRequestUseCase: ICreateTeachingRequestUseCase,
    private readonly getSkillListingsUseCase: IGetSkillListingsUseCase,
    private readonly getSkillListingByIdUseCase: IGetSkillListingByIdUseCase
  ) {}

  private buildCreateInput(req: Request): CreateSkillListingInput {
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
      const listing = await execute(this.buildCreateInput(req));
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

  getSkillListings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = req.validatedQuery as GetSkillListingsInput;
      const result = await this.getSkillListingsUseCase.execute({
        ...query,
        excludeUserId: req.user?.userId
      });

      res.status(200).json({
        success: true,
        message: "Skill listings fetched successfully",
        data: result.items,
        pagination: result.pagination,
        counts: result.counts
      });
    } catch (error) {
      next(error);
    }
  };

  getSkillListingById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validatedParams as { id: string };
      const listing = await this.getSkillListingByIdUseCase.execute(id);

      res.status(200).json({
        success: true,
        message: "Skill listing fetched successfully",
        data: listing
      });
    } catch (error) {
      next(error);
    }
  };
}
