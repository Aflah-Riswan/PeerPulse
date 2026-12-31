export interface UserProfileSummary {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string;
  tagline: string;
  highlightedSkills: string[];
  preferredLanguage: string;
  isVerifiedMentor: boolean;
  reputationScore: number;
  averageRating: number;
  totalReviewsCount: number;
  sessionsCompleted: number;
  isProUnlocked: boolean;
  role: string;
  moderationStatus: string;
  strikesCount: number;
}
