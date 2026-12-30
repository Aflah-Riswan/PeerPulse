import type { ServiceDefinition } from "@grpc/grpc-js";

export interface UserSummaryDto {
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

export interface GetUserByIdGrpcInput {
  userId: string;
}

export interface GetUsersBatchGrpcInput {
  userIds: string[];
}

export interface SearchUsersGrpcInput {
  query: string;
  excludeUserId?: string;
  limit?: number;
}

export interface UpdateUserSessionStatsInput {
  userId: string;
  incrementSessionsCompleted: boolean;
  rating?: number;
  reputationDelta?: number;
}

export interface UserSessionStatsDbUpdate {
  sessionsCompleted: number;
  averageRating: number;
  totalReviewsCount: number;
  reputationScore: number;
}

export interface LoadedUserProto {
  user: {
    UserGrpcService: {
      service: ServiceDefinition;
    };
  };
}
