import type { SkillListingEntity } from "../../domain/entities/skill-listing.entity.js";
import type { SkillListingCreatorInfo, SkillListingDetails } from "../types/skill-listing.types.js";
import type { UserProfileSummary } from "../types/user-directory.types.js";

export const toCreatorInfo = (user: UserProfileSummary): SkillListingCreatorInfo => ({
  id: user.id,
  fullName: user.fullName,
  avatarUrl: user.avatarUrl,
  tagline: user.tagline,
  isVerifiedMentor: user.isVerifiedMentor,
  reputationScore: user.reputationScore,
  averageRating: user.averageRating,
  totalReviewsCount: user.totalReviewsCount
});

export const toSkillListingDetails = (
  listing: SkillListingEntity,
  creator: UserProfileSummary
): SkillListingDetails => ({
  id: listing.id,
  userId: listing.userId,
  type: listing.type,
  topic: listing.topic,
  category: listing.category,
  skillName: listing.skillName,
  level: listing.level,
  description: listing.description,
  pricingType: listing.pricingType,
  priceInr: listing.priceInr,
  urgency: listing.urgency,
  preferredDate: listing.preferredDate,
  deadlineDate: listing.deadlineDate,
  timeOfDay: listing.timeOfDay,
  targetTime: listing.targetTime,
  durationMinutes: listing.durationMinutes,
  preferredLanguage: listing.preferredLanguage,
  secondaryLanguage: listing.secondaryLanguage,
  status: listing.status,
  takenDownReason: listing.takenDownReason,
  createdAt: listing.createdAt,
  updatedAt: listing.updatedAt,
  creator: toCreatorInfo(creator)
});
