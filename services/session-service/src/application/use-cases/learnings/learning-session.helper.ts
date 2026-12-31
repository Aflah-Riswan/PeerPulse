import type { Prisma } from "@prisma/client";
import type { ReviewEntity } from "../../../domain/entities/review.entity.js";
import type { SessionEntity } from "../../../domain/entities/session.entity.js";
import type { SessionStatus } from "../../../domain/types/session-domain.types.js";
import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { IReviewRepository } from "../../interfaces/repositories/review.repository.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import { toSessionWithMentor } from "../../mappers/learning-session.mapper.js";
import type { SortDirection } from "../../types/base-repository.types.js";
import type {
  GetMySessionsQuery,
  LearningSessionItem,
  MySessionsListResult
} from "../../types/my-learnings.types.js";
import type { UserProfileSummary } from "../../types/user-directory.types.js";

export const addMentorsToSessions = async (
  sessions: SessionEntity[],
  includeReviews: boolean,
  userDirectoryGateway: IUserDirectoryGateway,
  reviewRepository: IReviewRepository
): Promise<LearningSessionItem[]> => {
  if (sessions.length === 0) {
    return [];
  }

  const mentorIds = Array.from(new Set(sessions.map((item) => item.mentorId)));
  const sessionIds = sessions.map((item) => item.id);

  const [mentors, reviews] = await Promise.all([
    userDirectoryGateway.getUsersBatch(mentorIds),
    includeReviews ? reviewRepository.findBySessionIds(sessionIds) : Promise.resolve([])
  ]);

  const mentorById = new Map<string, UserProfileSummary>(
    mentors.map((mentor) => [mentor.id, mentor])
  );
  const reviewBySessionId = new Map<string, ReviewEntity>(
    reviews.map((review) => [review.sessionId, review])
  );

  return sessions.map((session) => toSessionWithMentor(session, mentorById, reviewBySessionId));
};

export const getStudentSessionsByStatuses = async (
  query: GetMySessionsQuery,
  statuses: SessionStatus[],
  sort: Record<string, SortDirection>,
  includeReviews: boolean,
  sessionRepository: ISessionRepository,
  userDirectoryGateway: IUserDirectoryGateway,
  reviewRepository: IReviewRepository
): Promise<MySessionsListResult> => {
  return getStudentSessionsByFilter(
    query,
    { status: { in: statuses } },
    sort,
    includeReviews,
    sessionRepository,
    userDirectoryGateway,
    reviewRepository
  );
};

export const getStudentSessionsByFilter = async (
  query: GetMySessionsQuery,
  extraFilter: Prisma.SessionWhereInput,
  sort: Record<string, SortDirection>,
  includeReviews: boolean,
  sessionRepository: ISessionRepository,
  userDirectoryGateway: IUserDirectoryGateway,
  reviewRepository: IReviewRepository
): Promise<MySessionsListResult> => {
  const filter: Prisma.SessionWhereInput = {
    studentId: query.userId,
    ...extraFilter
  };

  if (query.category) {
    filter.category = { equals: query.category, mode: "insensitive" };
  }

  const result = await sessionRepository.findPaginated(filter, query.page, query.limit, sort);
  const items = await addMentorsToSessions(
    result.items,
    includeReviews,
    userDirectoryGateway,
    reviewRepository
  );

  return {
    items,
    pagination: result.pagination
  };
};
