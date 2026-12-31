import type { NextFunction, Request, Response } from "express";
import type { IDeleteMyRequestUseCase } from "../../application/interfaces/use-cases/delete-my-request.use-case.interface.js";
import type { IGetMyActiveRequestsUseCase } from "../../application/interfaces/use-cases/get-my-active-requests.use-case.interface.js";
import type { IGetMyFavoriteMentorsUseCase } from "../../application/interfaces/use-cases/get-my-favorite-mentors.use-case.interface.js";
import type { IGetMyLearningSummaryUseCase } from "../../application/interfaces/use-cases/get-my-learning-summary.use-case.interface.js";
import type { IGetMyMentorOffersUseCase } from "../../application/interfaces/use-cases/get-my-mentor-offers.use-case.interface.js";
import type { IGetMyPastSessionsUseCase } from "../../application/interfaces/use-cases/get-my-past-sessions.use-case.interface.js";
import type { IGetMyUpcomingClassesUseCase } from "../../application/interfaces/use-cases/get-my-upcoming-classes.use-case.interface.js";
import type { IUpdateMyRequestUseCase } from "../../application/interfaces/use-cases/update-my-request.use-case.interface.js";
import type {
  GetMyRequestsQuery,
  GetMySessionsQuery,
  UpdateMyRequestBody
} from "../../application/types/my-learnings.types.js";
import { AppError } from "../../errors/app.error.js";
import type { IMyLearningsController } from "../interfaces/my-learnings.controller.interface.js";

export class MyLearningsController implements IMyLearningsController {
  constructor(
    private readonly getMyLearningSummaryUseCase: IGetMyLearningSummaryUseCase,
    private readonly getMyUpcomingClassesUseCase: IGetMyUpcomingClassesUseCase,
    private readonly getMyMentorOffersUseCase: IGetMyMentorOffersUseCase,
    private readonly getMyPastSessionsUseCase: IGetMyPastSessionsUseCase,
    private readonly getMyActiveRequestsUseCase: IGetMyActiveRequestsUseCase,
    private readonly updateMyRequestUseCase: IUpdateMyRequestUseCase,
    private readonly deleteMyRequestUseCase: IDeleteMyRequestUseCase,
    private readonly getMyFavoriteMentorsUseCase: IGetMyFavoriteMentorsUseCase
  ) {}

  private getUserId(req: Request): string {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError("Authentication required. Please log in", 401);
    }
    return userId;
  }

  getSummary = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const summary = await this.getMyLearningSummaryUseCase.execute(this.getUserId(req));
      res.status(200).json({
        success: true,
        message: "Learning summary fetched successfully",
        data: summary
      });
    } catch (error) {
      next(error);
    }
  };

  getUpcomingClasses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = req.validatedQuery as Omit<GetMySessionsQuery, "userId">;
      const result = await this.getMyUpcomingClassesUseCase.execute({
        ...query,
        userId: this.getUserId(req)
      });

      res.status(200).json({
        success: true,
        message: "Upcoming classes fetched successfully",
        data: result.items,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  };

  getMentorOffers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = req.validatedQuery as Omit<GetMySessionsQuery, "userId">;
      const result = await this.getMyMentorOffersUseCase.execute({
        ...query,
        userId: this.getUserId(req)
      });

      res.status(200).json({
        success: true,
        message: "Mentor teaching offers fetched successfully",
        data: result.items,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  };

  getPastSessions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = req.validatedQuery as Omit<GetMySessionsQuery, "userId">;
      const result = await this.getMyPastSessionsUseCase.execute({
        ...query,
        userId: this.getUserId(req)
      });

      res.status(200).json({
        success: true,
        message: "Past sessions fetched successfully",
        data: result.items,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  };

  getActiveRequests = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = req.validatedQuery as Omit<GetMyRequestsQuery, "userId">;
      const result = await this.getMyActiveRequestsUseCase.execute({
        ...query,
        userId: this.getUserId(req)
      });

      res.status(200).json({
        success: true,
        message: "Your active learning requests fetched successfully",
        data: result.items,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  };

  updateRequest = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validatedParams as { id: string };
      const body = req.body as UpdateMyRequestBody;
      const updated = await this.updateMyRequestUseCase.execute({
        ...body,
        listingId: id,
        userId: this.getUserId(req)
      });

      res.status(200).json({
        success: true,
        message: "Learning request updated successfully",
        data: updated
      });
    } catch (error) {
      next(error);
    }
  };

  deleteRequest = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validatedParams as { id: string };
      const result = await this.deleteMyRequestUseCase.execute({
        listingId: id,
        userId: this.getUserId(req)
      });

      res.status(200).json({
        success: true,
        message: "Learning request deleted successfully",
        data: result
      });
    } catch (error) {
      next(error);
    }
  };

  getFavoriteMentors = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const mentors = await this.getMyFavoriteMentorsUseCase.execute(this.getUserId(req));
      res.status(200).json({
        success: true,
        message: "Favorite mentors fetched successfully",
        data: mentors
      });
    } catch (error) {
      next(error);
    }
  };
}
