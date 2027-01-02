import type { NextFunction, Request, Response } from "express";
import type { IAcceptSessionProposalUseCase } from "../../application/interfaces/use-cases/accept-session-proposal.use-case.interface.js";
import type { IAssignAiInterviewUseCase } from "../../application/interfaces/use-cases/assign-ai-interview.use-case.interface.js";
import type { IBookSessionUseCase } from "../../application/interfaces/use-cases/book-session.use-case.interface.js";
import type { ICancelSessionUseCase } from "../../application/interfaces/use-cases/cancel-session.use-case.interface.js";
import type { ICompleteSessionUseCase } from "../../application/interfaces/use-cases/complete-session.use-case.interface.js";
import type { IOfferToTeachUseCase } from "../../application/interfaces/use-cases/offer-to-teach.use-case.interface.js";
import type { IReactivateCancelledSessionUseCase } from "../../application/interfaces/use-cases/reactivate-cancelled-session.use-case.interface.js";
import type { IRejectSessionProposalUseCase } from "../../application/interfaces/use-cases/reject-session-proposal.use-case.interface.js";
import type { IReportSessionAbuseUseCase } from "../../application/interfaces/use-cases/report-session-abuse.use-case.interface.js";
import type { ISubmitSessionReviewUseCase } from "../../application/interfaces/use-cases/submit-session-review.use-case.interface.js";
import type { IUpdateSessionNotesUseCase } from "../../application/interfaces/use-cases/update-session-notes.use-case.interface.js";
import type {
  AcceptSessionBody,
  AssignAiInterviewBody,
  BookSessionBody,
  CompleteSessionBody,
  OfferTeachBody,
  ReactivateSessionBody,
  ReportSessionAbuseBody,
  SubmitSessionReviewBody,
  UpdateSessionNotesBody
} from "../../application/types/session-booking.types.js";
import { AppError } from "../../errors/app.error.js";
import type { ISessionBookingController } from "../interfaces/session-booking.controller.interface.js";
import { IJoinLiveRoomUseCase } from "../../application/interfaces/use-cases/join-live-room.interface.js";
import { IGetLiveRoomDetailsUseCase } from "../../application/interfaces/use-cases/get-liveroom-details.interface.js";

export class SessionBookingController implements ISessionBookingController {
  constructor(
    private readonly bookSessionUseCase: IBookSessionUseCase,
    private readonly offerToTeachUseCase: IOfferToTeachUseCase,
    private readonly acceptSessionProposalUseCase: IAcceptSessionProposalUseCase,
    private readonly rejectSessionProposalUseCase: IRejectSessionProposalUseCase,
    private readonly cancelSessionUseCase: ICancelSessionUseCase,
    private readonly reactivateCancelledSessionUseCase: IReactivateCancelledSessionUseCase,
    private readonly completeSessionUseCase: ICompleteSessionUseCase,
    private readonly updateSessionNotesUseCase: IUpdateSessionNotesUseCase,
    private readonly submitSessionReviewUseCase: ISubmitSessionReviewUseCase,
    private readonly joinLiveRoomUseCase: IJoinLiveRoomUseCase,
    private readonly getLiveRoomDetailsUseCase: IGetLiveRoomDetailsUseCase,
    private readonly reportSessionAbuseUseCase: IReportSessionAbuseUseCase,
    private readonly assignAiInterviewUseCase: IAssignAiInterviewUseCase
  ) {}

  private getUserId(req: Request): string {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError("Authentication required. Please log in", 401);
    }
    return userId;
  }

  bookSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validatedParams as { id: string };
      const body = req.body as BookSessionBody;
      const created = await this.bookSessionUseCase.execute({
        ...body,
        listingId: id,
        studentId: this.getUserId(req)
      });

      res.status(201).json({
        success: true,
        message: "Session booking request sent to mentor",
        data: created
      });
    } catch (error) {
      next(error);
    }
  };

  offerToTeach = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validatedParams as { id: string };
      const body = req.body as OfferTeachBody;
      const created = await this.offerToTeachUseCase.execute({
        ...body,
        listingId: id,
        mentorId: this.getUserId(req)
      });

      res.status(201).json({
        success: true,
        message: "Teaching offer sent to student",
        data: created
      });
    } catch (error) {
      next(error);
    }
  };

  acceptSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validatedParams as { id: string };
      const body = req.body as AcceptSessionBody;
      const updated = await this.acceptSessionProposalUseCase.execute({
        ...body,
        sessionId: id,
        userId: this.getUserId(req)
      });

      res.status(200).json({
        success: true,
        message: "Session accepted and scheduled successfully",
        data: updated
      });
    } catch (error) {
      next(error);
    }
  };

  rejectSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validatedParams as { id: string };
      const { reason } = req.body as { reason: string };
      const updated = await this.rejectSessionProposalUseCase.execute({
        sessionId: id,
        userId: this.getUserId(req),
        reason
      });

      res.status(200).json({
        success: true,
        message: "Session proposal rejected",
        data: updated
      });
    } catch (error) {
      next(error);
    }
  };

  cancelSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validatedParams as { id: string };
      const { reason } = req.body as { reason?: string };
      const updated = await this.cancelSessionUseCase.execute({
        sessionId: id,
        userId: this.getUserId(req),
        reason
      });

      res.status(200).json({
        success: true,
        message: "Session cancelled successfully",
        data: updated
      });
    } catch (error) {
      next(error);
    }
  };

  reactivateSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validatedParams as { id: string };
      const body = req.body as ReactivateSessionBody;
      const result = await this.reactivateCancelledSessionUseCase.execute({
        ...body,
        sessionId: id,
        userId: this.getUserId(req)
      });

      res.status(200).json({
        success: true,
        message:
          result.mode === "reopen_listing"
            ? "Learning request reactivated and cleared from past sessions"
            : "Session reactivated and moved back to active sessions",
        data: result
      });
    } catch (error) {
      next(error);
    }
  };

  completeSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validatedParams as { id: string };
      const body = req.body as CompleteSessionBody;
      const updated = await this.completeSessionUseCase.execute({
        ...body,
        sessionId: id,
        userId: this.getUserId(req)
      });

      res.status(200).json({
        success: true,
        message: "Session marked as completed",
        data: updated
      });
    } catch (error) {
      next(error);
    }
  };

  updateSessionNotes = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validatedParams as { id: string };
      const body = req.body as UpdateSessionNotesBody;
      const updated = await this.updateSessionNotesUseCase.execute({
        ...body,
        sessionId: id,
        userId: this.getUserId(req)
      });

      res.status(200).json({
        success: true,
        message: "Session notes saved",
        data: updated
      });
    } catch (error) {
      next(error);
    }
  };

  submitReview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validatedParams as { id: string };
      const body = req.body as SubmitSessionReviewBody;
      const review = await this.submitSessionReviewUseCase.execute({
        ...body,
        sessionId: id,
        userId: this.getUserId(req)
      });

      res.status(201).json({
        success: true,
        message: "Review submitted successfully",
        data: review
      });
    } catch (error) {
      next(error);
    }
  };

  reportSessionAbuse = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validatedParams as { id: string };
      const body = req.body as ReportSessionAbuseBody;
      const report = await this.reportSessionAbuseUseCase.execute({
        ...body,
        sessionId: id,
        userId: this.getUserId(req)
      });

      res.status(201).json({
        success: true,
        message: "Abuse report submitted to moderation team",
        data: report
      });
    } catch (error) {
      next(error);
    }
  };

  assignAiInterview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validatedParams as { id: string };
      const body = req.body as AssignAiInterviewBody;
      const updated = await this.assignAiInterviewUseCase.execute({
        ...body,
        sessionId: id,
        mentorId: this.getUserId(req)
      });

      res.status(200).json({
        success: true,
        message: "AI interview assigned to student successfully",
        data: updated
      });
    } catch (error) {
      next(error);
    }
  };
  getLiveRoomDetails = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validatedParams as { id: string };
      const details = await this.getLiveRoomDetailsUseCase.execute({
        sessionId: id,
        userId: this.getUserId(req)
      });

      res.status(200).json({
        success: true,
        message: "Live room details fetched successfully",
        data: details
      });
    } catch (error) {
      next(error);
    }
  };

  joinLiveRoom = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validatedParams as { id: string };
      const details = await this.joinLiveRoomUseCase.execute({
        sessionId: id,
        userId: this.getUserId(req)
      });

      res.status(200).json({
        success: true,
        message: "Joined live room successfully",
        data: details
      });
    } catch (error) {
      next(error);
    }
  };
}
