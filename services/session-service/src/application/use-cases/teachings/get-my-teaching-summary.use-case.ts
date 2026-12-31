import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { IReviewRepository } from "../../interfaces/repositories/review.repository.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { IGetMyTeachingSummaryUseCase } from "../../interfaces/use-cases/get-my-teaching-summary.use-case.interface.js";
import type { MyTeachingSummary } from "../../types/my-teachings.types.js";

const FREE_SESSION_TARGET = 3;

export class GetMyTeachingSummaryUseCase implements IGetMyTeachingSummaryUseCase {
  constructor(
    private readonly sessionRepository: ISessionRepository,
    private readonly reviewRepository: IReviewRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway
  ) {}

  async execute(userId: string): Promise<MyTeachingSummary> {
    const [
      completedSessions,
      pendingRequestsCount,
      sentOffersCount,
      upcomingClassesCount,
      pastSessionsCount,
      reviews,
      mentorProfile
    ] = await Promise.all([
      this.sessionRepository.findMentorSessionsByStatus(userId, "completed"),
      this.sessionRepository.count({
        mentorId: userId,
        status: "pending",
        initiatedBy: "student"
      }),
      this.sessionRepository.count({
        mentorId: userId,
        status: "pending",
        initiatedBy: "mentor"
      }),
      this.sessionRepository.count({
        mentorId: userId,
        status: { in: ["scheduled", "live"] }
      }),
      this.sessionRepository.count({
        mentorId: userId,
        status: { in: ["completed", "cancelled", "rejected", "disputed"] },
        dismissedByMentor: false
      }),
      this.reviewRepository.findByMentorId(userId),
      this.userDirectoryGateway.getUserById(userId).catch(() => null)
    ]);

    const freeSessionsTaughtCount = completedSessions.filter(
      (item) => item.pricingType === "free"
    ).length;

    const releasedEarnings = completedSessions
      .filter((item) => item.pricingType === "paid" && item.escrowStatus === "released")
      .reduce((sum, item) => sum + item.feeAmountInr, 0);

    const totalReviewsCount =
      reviews.length > 0 ? reviews.length : (mentorProfile?.totalReviewsCount ?? 0);
    const averageRating =
      reviews.length > 0
        ? Math.round((reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length) * 10) /
          10
        : (mentorProfile?.averageRating ?? 0);

    return {
      freeSessionsTaughtCount,
      freeSessionTarget: FREE_SESSION_TARGET,
      isProUnlocked:
        Boolean(mentorProfile?.isProUnlocked) || freeSessionsTaughtCount >= FREE_SESSION_TARGET,
      averageRating,
      totalReviewsCount,
      walletEarningsInr: Math.round(releasedEarnings * 100) / 100,
      pendingRequestsCount,
      sentOffersCount,
      upcomingClassesCount,
      pastSessionsCount
    };
  }
}
