import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { IGetMyLearningSummaryUseCase } from "../../interfaces/use-cases/get-my-learning-summary.use-case.interface.js";
import type { MyLearningSummary } from "../../types/my-learnings.types.js";

export class GetMyLearningSummaryUseCase implements IGetMyLearningSummaryUseCase {
  constructor(private readonly sessionRepository: ISessionRepository) {}

  async execute(userId: string): Promise<MyLearningSummary> {
    const [completedSessions, upcomingClassesCount, pendingMentorOffersCount, pastSessionsCount] =
      await Promise.all([
        this.sessionRepository.findStudentSessionsByStatus(userId, "completed"),
        this.sessionRepository.count({
          studentId: userId,
          OR: [
            { status: { in: ["scheduled", "live"] } },
            { status: "pending", initiatedBy: "student" }
          ]
        }),
        this.sessionRepository.count({
          studentId: userId,
          status: "pending",
          initiatedBy: "mentor"
        }),
        this.sessionRepository.count({
          studentId: userId,
          status: { in: ["completed", "cancelled", "rejected", "disputed"] },
          dismissedByStudent: false
        })
      ]);

    const totalMinutes = completedSessions.reduce((sum, item) => sum + item.durationMinutes, 0);
    const hoursLearned = Math.round((totalMinutes / 60) * 10) / 10;

    const exploredCategories = Array.from(
      new Set(completedSessions.map((item) => item.category.trim()).filter(Boolean))
    );

    return {
      hoursLearned,
      completedSessionsCount: completedSessions.length,
      topicsExploredCount: exploredCategories.length,
      exploredCategories: exploredCategories.slice(0, 4),
      averageAiScore: null,
      upcomingClassesCount,
      pendingMentorOffersCount,
      pastSessionsCount
    };
  }
}
