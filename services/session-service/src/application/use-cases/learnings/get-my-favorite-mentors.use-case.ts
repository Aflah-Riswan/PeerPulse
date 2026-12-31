import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { IReviewRepository } from "../../interfaces/repositories/review.repository.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { IGetMyFavoriteMentorsUseCase } from "../../interfaces/use-cases/get-my-favorite-mentors.use-case.interface.js";
import { defaultCreatorInfo, toCreatorInfo } from "../../mappers/skill-listing.mapper.js";
import type { FavoriteMentorItem } from "../../types/my-learnings.types.js";
import type { UserProfileSummary } from "../../types/user-directory.types.js";

export class GetMyFavoriteMentorsUseCase implements IGetMyFavoriteMentorsUseCase {
  constructor(
    private readonly reviewRepository: IReviewRepository,
    private readonly sessionRepository: ISessionRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway
  ) {}

  async execute(userId: string): Promise<FavoriteMentorItem[]> {
    const [topReviews, completedSessions] = await Promise.all([
      this.reviewRepository.findByStudentWithMinRating(userId, 4),
      this.sessionRepository.findStudentSessionsByStatus(userId, "completed")
    ]);

    if (topReviews.length === 0) {
      return [];
    }

    const sessionsCountByMentor = new Map<string, number>();
    for (const session of completedSessions) {
      sessionsCountByMentor.set(
        session.mentorId,
        (sessionsCountByMentor.get(session.mentorId) ?? 0) + 1
      );
    }

    const reviewStatsByMentor = new Map<
      string,
      { ratingSum: number; count: number; lastTopic: string }
    >();

    for (const review of topReviews) {
      const current = reviewStatsByMentor.get(review.mentorId) ?? {
        ratingSum: 0,
        count: 0,
        lastTopic: review.topic
      };
      current.ratingSum += review.rating;
      current.count += 1;
      reviewStatsByMentor.set(review.mentorId, current);
    }

    const mentorIds = Array.from(reviewStatsByMentor.keys());
    const mentorProfiles = await this.userDirectoryGateway.getUsersBatch(mentorIds);
    const mentorById = new Map<string, UserProfileSummary>(
      mentorProfiles.map((mentor) => [mentor.id, mentor])
    );

    return mentorIds
      .map((mentorId) => {
        const stats = reviewStatsByMentor.get(mentorId)!;
        const profile = mentorById.get(mentorId);
        return {
          mentor: profile ? toCreatorInfo(profile) : defaultCreatorInfo(mentorId),
          givenAverageRating: Math.round((stats.ratingSum / stats.count) * 10) / 10,
          completedSessionsWithYou: sessionsCountByMentor.get(mentorId) ?? stats.count,
          lastSessionTopic: stats.lastTopic
        };
      })
      .sort(
        (a, b) =>
          b.givenAverageRating - a.givenAverageRating ||
          b.completedSessionsWithYou - a.completedSessionsWithYou
      )
      .slice(0, 6);
  }
}
