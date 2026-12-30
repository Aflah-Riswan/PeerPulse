import { IUserDocument } from "../../models/user.models.js";
import { UserSummaryDto } from "../../types/grpc-user.types.js";
import { UserModerationStatus } from "../../types/moderation.types.js";

export const toUserSummaryDto = (user: IUserDocument): UserSummaryDto => ({
  id: user._id.toString(),
  fullName: user.fullName,
  email: user.email,
  avatarUrl: user.avatarUrl ?? "",
  tagline: user.tagline ?? "",
  highlightedSkills: user.highlightedSkils ?? [],
  preferredLanguage: user.preferredLanguage ?? "en",
  isVerifiedMentor: user.isVerifiedMentor,
  reputationScore: user.reputationScore,
  averageRating: user.averageRating,
  totalReviewsCount: user.totalReviewsCount,
  sessionsCompleted: user.sessionsCompleted,
  isProUnlocked: user.isProUnlocked,
  role: user.roles,
  moderationStatus: user.moderation?.status ?? UserModerationStatus.ACTIVE,
  strikesCount: user.moderation?.strikesCount ?? 0
});
