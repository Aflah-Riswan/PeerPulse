import type { NextFunction, Request, Response } from "express";
import type { IDeleteMyTeachingOfferUseCase } from "../../application/interfaces/use-cases/delete-my-teaching-offer.use-case.interface.js";
import type { IGetMyTeachingAppreciationsUseCase } from "../../application/interfaces/use-cases/get-my-teaching-appreciations.use-case.interface.js";
import type { IGetMyTeachingOffersUseCase } from "../../application/interfaces/use-cases/get-my-teaching-offers.use-case.interface.js";
import type { IGetMyTeachingSummaryUseCase } from "../../application/interfaces/use-cases/get-my-teaching-summary.use-case.interface.js";
import type { IGetTeachingPastSessionsUseCase } from "../../application/interfaces/use-cases/get-teaching-past-sessions.use-case.interface.js";
import type { IGetTeachingSentOffersUseCase } from "../../application/interfaces/use-cases/get-teaching-sent-offers.use-case.interface.js";
import type { IGetTeachingStudentRequestsUseCase } from "../../application/interfaces/use-cases/get-teaching-student-requests.use-case.interface.js";
import type { IGetTeachingUpcomingClassesUseCase } from "../../application/interfaces/use-cases/get-teaching-upcoming-classes.use-case.interface.js";
import type { IUpdateMyTeachingOfferUseCase } from "../../application/interfaces/use-cases/update-my-teaching-offer.use-case.interface.js";
import type {
  GetAppreciationsQuery,
  GetMyOffersQuery,
  GetTeachingSessionsQuery,
  UpdateMyOfferBody
} from "../../application/types/my-teachings.types.js";
import { AppError } from "../../errors/app.error.js";
import type { IMyTeachingsController } from "../interfaces/my-teachings.controller.interface.js";

export class MyTeachingsController implements IMyTeachingsController {
  constructor(
    private readonly getMyTeachingSummaryUseCase: IGetMyTeachingSummaryUseCase,
    private readonly getTeachingUpcomingClassesUseCase: IGetTeachingUpcomingClassesUseCase,
    private readonly getTeachingStudentRequestsUseCase: IGetTeachingStudentRequestsUseCase,
    private readonly getTeachingSentOffersUseCase: IGetTeachingSentOffersUseCase,
    private readonly getTeachingPastSessionsUseCase: IGetTeachingPastSessionsUseCase,
    private readonly getMyTeachingOffersUseCase: IGetMyTeachingOffersUseCase,
    private readonly updateMyTeachingOfferUseCase: IUpdateMyTeachingOfferUseCase,
    private readonly deleteMyTeachingOfferUseCase: IDeleteMyTeachingOfferUseCase,
    private readonly getMyTeachingAppreciationsUseCase: IGetMyTeachingAppreciationsUseCase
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
      const summary = await this.getMyTeachingSummaryUseCase.execute(this.getUserId(req));
      res.status(200).json({
        success: true,
        message: "Teaching summary fetched successfully",
        data: summary
      });
    } catch (error) {
      next(error);
    }
  };

  getUpcomingClasses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = req.validatedQuery as Omit<GetTeachingSessionsQuery, "userId">;
      const result = await this.getTeachingUpcomingClassesUseCase.execute({
        ...query,
        userId: this.getUserId(req)
      });

      res.status(200).json({
        success: true,
        message: "Upcoming teaching classes fetched successfully",
        data: result.items,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  };

  getStudentRequests = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = req.validatedQuery as Omit<GetTeachingSessionsQuery, "userId">;
      const result = await this.getTeachingStudentRequestsUseCase.execute({
        ...query,
        userId: this.getUserId(req)
      });

      res.status(200).json({
        success: true,
        message: "Student session requests fetched successfully",
        data: result.items,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  };

  getSentOffers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = req.validatedQuery as Omit<GetTeachingSessionsQuery, "userId">;
      const result = await this.getTeachingSentOffersUseCase.execute({
        ...query,
        userId: this.getUserId(req)
      });

      res.status(200).json({
        success: true,
        message: "Sent teaching offers fetched successfully",
        data: result.items,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  };

  getPastSessions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = req.validatedQuery as Omit<GetTeachingSessionsQuery, "userId">;
      const result = await this.getTeachingPastSessionsUseCase.execute({
        ...query,
        userId: this.getUserId(req)
      });

      res.status(200).json({
        success: true,
        message: "Past teaching sessions fetched successfully",
        data: result.items,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  };

  getMyOffers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = req.validatedQuery as Omit<GetMyOffersQuery, "userId">;
      const result = await this.getMyTeachingOffersUseCase.execute({
        ...query,
        userId: this.getUserId(req)
      });

      res.status(200).json({
        success: true,
        message: "Your teaching offers fetched successfully",
        data: result.items,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  };

  updateOffer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validatedParams as { id: string };
      const body = req.body as UpdateMyOfferBody;
      const updated = await this.updateMyTeachingOfferUseCase.execute({
        ...body,
        listingId: id,
        userId: this.getUserId(req)
      });

      res.status(200).json({
        success: true,
        message: "Teaching offer updated successfully",
        data: updated
      });
    } catch (error) {
      next(error);
    }
  };

  deleteOffer = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validatedParams as { id: string };
      const result = await this.deleteMyTeachingOfferUseCase.execute({
        listingId: id,
        userId: this.getUserId(req)
      });

      res.status(200).json({
        success: true,
        message: "Teaching offer deleted successfully",
        data: result
      });
    } catch (error) {
      next(error);
    }
  };

  getAppreciations = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = req.validatedQuery as Omit<GetAppreciationsQuery, "userId">;
      const result = await this.getMyTeachingAppreciationsUseCase.execute({
        ...query,
        userId: this.getUserId(req)
      });

      res.status(200).json({
        success: true,
        message: "Student appreciations fetched successfully",
        data: result.items,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  };
}
