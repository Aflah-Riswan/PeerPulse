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

    if (existing.studentId !== input.studentId) {
      throw new AppError("Only the student can submit a review for this session", 403);
    }

    if (existing.status !== "completed") {
      throw new AppError("You can only review completed sessions", 400);
    }

    if (existing.hasReviewed) {
      throw new AppError("You have already reviewed this session", 409);
    }

    const existingReviews = await this.reviewRepository.findBySessionIds([existing.id]);
    if (existingReviews.length > 0) {
      throw new AppError("You have already reviewed this session", 409);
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
          topic: existing.topic,
          rating: input.rating,
          compliments,
          comment
        },
        tx
      );

      await this.sessionRepository.updateById(existing.id, { hasReviewed: true }, tx);

      return review;
    });

    try {
      await this.userDirectoryGateway.updateUserSessionStats({
        userId: existing.mentorId,
        incrementSessionsCompleted: false,
        rating: input.rating,
        reputationDelta: input.rating >= 4 ? 15 : 5
      });
    } catch (error) {
      console.warn("Failed to sync mentor review stats via gRPC:", error);
    }

    return {
      id: createdReview.id,
      sessionId: createdReview.sessionId,
      mentorId: createdReview.mentorId,
      studentId: createdReview.studentId,
      topic: createdReview.topic,
      rating: createdReview.rating,
      compliments: createdReview.compliments,
      comment: createdReview.comment,
      createdAt: createdReview.createdAt
    };
  }
}
