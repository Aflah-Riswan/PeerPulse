import type { SessionInitiator } from "../../../domain/types/session-domain.types.js";
import { AppError } from "../../../errors/app.error.js";
import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { IReviewRepository } from "../../interfaces/repositories/review.repository.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { ITransactionRunner } from "../../interfaces/repositories/transaction-runner.interface.js";
import type { ISubmitSessionReviewUseCase } from "../../interfaces/use-cases/submit-session-review.use-case.interface.js";
import type {
  SessionReviewDetails,
  SubmitSessionReviewInput
} from "../../types/session-booking.types.js";

export class SubmitSessionReviewUseCase implements ISubmitSessionReviewUseCase {
  constructor(
    private readonly sessionRepository: ISessionRepository,
    private readonly reviewRepository: IReviewRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway,
    private readonly transactionRunner: ITransactionRunner
  ) {}

  async execute(input: SubmitSessionReviewInput): Promise<SessionReviewDetails> {
    const existing = await this.sessionRepository.findById(input.sessionId);
    if (!existing) {
      throw new AppError("Session not found", 404);
    }

    if (existing.studentId !== input.userId && existing.mentorId !== input.userId) {
      throw new AppError("You do not have permission to review this session", 403);
    }

    if (existing.status !== "completed") {
      throw new AppError("You can only review completed sessions", 400);
    }

    const reviewerRole: SessionInitiator =
      existing.studentId === input.userId ? "student" : "mentor";

    if (reviewerRole === "student" && existing.hasReviewed) {
      throw new AppError("You have already reviewed this session", 409);
    }

    const existingReviews = await this.reviewRepository.findBySessionIds(
      [existing.id],
      reviewerRole
    );
    if (existingReviews.length > 0) {
      throw new AppError("You have already submitted your review for this session", 409);
    }

    const compliments = Array.from(
      new Set((input.compliments ?? []).map((item) => item.trim()).filter(Boolean))
    ).slice(0, 8);
    const comment = input.comment?.trim() ?? "";

    const createdReview = await this.transactionRunner.run(async (tx) => {
      const review = await this.reviewRepository.create(
        {
          sessionId: existing.id,
          mentorId: existing.mentorId,
          studentId: existing.studentId,
          reviewerRole,
          topic: existing.topic,
          rating: input.rating,
          compliments,
          comment
        },
        tx
      );

      if (reviewerRole === "student") {
        await this.sessionRepository.updateById(existing.id, { hasReviewed: true }, tx);
      }

      return review;
    });

    const targetUserId = reviewerRole === "student" ? existing.mentorId : existing.studentId;
    try {
      await this.userDirectoryGateway.updateUserSessionStats({
        userId: targetUserId,
        incrementSessionsCompleted: false,
        ...(reviewerRole === "student" ? { rating: input.rating } : {}),
        reputationDelta: input.rating >= 4 ? 15 : 5
      });
    } catch (error) {
      console.warn("Failed to sync review stats via gRPC:", error);
    }

    return {
      id: createdReview.id,
      sessionId: createdReview.sessionId,
      mentorId: createdReview.mentorId,
      studentId: createdReview.studentId,
      reviewerRole: createdReview.reviewerRole,
      topic: createdReview.topic,
      rating: createdReview.rating,
      compliments: createdReview.compliments,
      comment: createdReview.comment,
      createdAt: createdReview.createdAt
    };
  }
}
