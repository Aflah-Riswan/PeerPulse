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
import { toSessionWithMentor } from "../../mappers/learning-session.mapper.js";
import { groupReviewsBySessionId } from "../../mappers/session-booking.mapper.js";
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
  reviewRepository: IReviewRepository,
  skillListingRepository?: ISkillListingRepository
): Promise<LearningSessionItem[]> => {
  if (sessions.length === 0) {
    return [];
  }

  const mentorIds = Array.from(new Set(sessions.map((item) => item.mentorId)));
  const sessionIds = sessions.map((item) => item.id);
  const listingIds = includeReviews
    ? Array.from(
        new Set(sessions.map((item) => item.listingId).filter((id): id is string => Boolean(id)))
      )
    : [];

  const [mentors, reviews, listings] = await Promise.all([
    userDirectoryGateway.getUsersBatch(mentorIds),
    includeReviews ? reviewRepository.findBySessionIds(sessionIds) : Promise.resolve([]),
    includeReviews && skillListingRepository && listingIds.length > 0
      ? skillListingRepository.findMany({ id: { in: listingIds } })
      : Promise.resolve([])
  ]);

  const mentorById = new Map<string, UserProfileSummary>(
    mentors.map((mentor) => [mentor.id, mentor])
  );
  const reviewPairBySessionId = groupReviewsBySessionId(reviews as ReviewEntity[]);
  const listingStatusById = new Map<string, SkillListingStatus>(
    listings.map((listing) => [listing.id, listing.status])
  );
  const listingTypeById = new Map<string, SkillListingType>(
    listings.map((listing) => [listing.id, listing.type])
  );

  return sessions.map((session) =>
    toSessionWithMentor(
      session,
      mentorById,
      reviewPairBySessionId,
      listingStatusById,
      listingTypeById
    )
  );
};

export const getStudentSessionsByStatuses = async (
  query: GetMySessionsQuery,
  statuses: SessionStatus[],
  sort: Record<string, SortDirection>,
  includeReviews: boolean,
  sessionRepository: ISessionRepository,
  userDirectoryGateway: IUserDirectoryGateway,
  reviewRepository: IReviewRepository,
  skillListingRepository?: ISkillListingRepository
): Promise<MySessionsListResult> => {
  return getStudentSessionsByFilter(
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

export const getStudentSessionsByFilter = async (
  query: GetMySessionsQuery,
  extraFilter: Prisma.SessionWhereInput,
  sort: Record<string, SortDirection>,
  includeReviews: boolean,
  sessionRepository: ISessionRepository,
  userDirectoryGateway: IUserDirectoryGateway,
  reviewRepository: IReviewRepository,
  skillListingRepository?: ISkillListingRepository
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
    reviewRepository,
    skillListingRepository
  );

  return {
    items,
    pagination: result.pagination
  };
};
