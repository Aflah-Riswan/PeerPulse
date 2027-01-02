import type { Prisma } from "@prisma/client";
import type { ReviewEntity } from "../../../domain/entities/review.entity.js";
import type { SessionEntity } from "../../../domain/entities/session.entity.js";
import type {
  SessionStatus,
  SkillListingStatus,
  SkillListingType
} from "../../../domain/types/session-domain.types.js";
import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { IReviewRepository } from "../../interfaces/repositories/review.repository.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import { groupReviewsBySessionId } from "../../mappers/session-booking.mapper.js";
import { toSessionWithStudent } from "../../mappers/teaching-session.mapper.js";
import type { SortDirection } from "../../types/base-repository.types.js";
import type {
  GetTeachingSessionsQuery,
  TeachingSessionItem,
  TeachingSessionsListResult
} from "../../types/my-teachings.types.js";
import type { UserProfileSummary } from "../../types/user-directory.types.js";

export const addStudentsToSessions = async (
  sessions: SessionEntity[],
  includeReviews: boolean,
  userDirectoryGateway: IUserDirectoryGateway,
  reviewRepository: IReviewRepository,
  skillListingRepository?: ISkillListingRepository
): Promise<TeachingSessionItem[]> => {
  if (sessions.length === 0) {
    return [];
  }

  const studentIds = Array.from(new Set(sessions.map((item) => item.studentId)));
  const sessionIds = sessions.map((item) => item.id);
  const listingIds = includeReviews
    ? Array.from(
        new Set(sessions.map((item) => item.listingId).filter((id): id is string => Boolean(id)))
      )
    : [];

  const [students, reviews, listings] = await Promise.all([
    userDirectoryGateway.getUsersBatch(studentIds),
    includeReviews ? reviewRepository.findBySessionIds(sessionIds) : Promise.resolve([]),
    includeReviews && skillListingRepository && listingIds.length > 0
      ? skillListingRepository.findMany({ id: { in: listingIds } })
      : Promise.resolve([])
  ]);

  const studentById = new Map<string, UserProfileSummary>(
    students.map((student) => [student.id, student])
  );
  const reviewPairBySessionId = groupReviewsBySessionId(reviews as ReviewEntity[]);
  const listingStatusById = new Map<string, SkillListingStatus>(
    listings.map((listing) => [listing.id, listing.status])
  );
  const listingTypeById = new Map<string, SkillListingType>(
    listings.map((listing) => [listing.id, listing.type])
  );

  return sessions.map((session) =>
    toSessionWithStudent(
      session,
      studentById,
      reviewPairBySessionId,
      listingStatusById,
      listingTypeById
    )
  );
};

export const getMentorSessionsByStatuses = async (
  query: GetTeachingSessionsQuery,
  statuses: SessionStatus[],
  sort: Record<string, SortDirection>,
  includeReviews: boolean,
  sessionRepository: ISessionRepository,
  userDirectoryGateway: IUserDirectoryGateway,
  reviewRepository: IReviewRepository,
  skillListingRepository?: ISkillListingRepository
): Promise<TeachingSessionsListResult> => {
  return getMentorSessionsByFilter(
    query,
    { status: { in: statuses } },
    sort,
    includeReviews,
    sessionRepository,
    userDirectoryGateway,
    reviewRepository,
    skillListingRepository
  );
};

export const getMentorSessionsByFilter = async (
  query: GetTeachingSessionsQuery,
  extraFilter: Prisma.SessionWhereInput,
  sort: Record<string, SortDirection>,
  includeReviews: boolean,
  sessionRepository: ISessionRepository,
  userDirectoryGateway: IUserDirectoryGateway,
  reviewRepository: IReviewRepository,
  skillListingRepository?: ISkillListingRepository
): Promise<TeachingSessionsListResult> => {
  const filter: Prisma.SessionWhereInput = {
    mentorId: query.userId,
    ...extraFilter
  };

  if (query.category) {
    filter.category = { equals: query.category, mode: "insensitive" };
  }

  const result = await sessionRepository.findPaginated(filter, query.page, query.limit, sort);
  const items = await addStudentsToSessions(
    result.items,
    includeReviews,
    userDirectoryGateway,
    reviewRepository,
    skillListingRepository
  );

  return {
    items,
    pagination: result.pagination
  };
};
