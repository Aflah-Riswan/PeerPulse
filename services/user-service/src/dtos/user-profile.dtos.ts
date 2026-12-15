import { IUserDocument } from "../models/user.models.js";
import { AuthProvider, CredentialStatus, ThemePreferences, UserRole } from "../types/user.types.js";

export interface UserHomeDto {
  fullName: string;
  avatarUrl?: string;
  isVerifiedMentor: boolean;
  isProUnlocked: boolean;
  roles: UserRole;
  reputationScore: number;
  sessionsCompleted: number;
  averageAiScore: number;
  freeSessionCount: number;
  freeSessionTarget: number;
  preferredTheme: ThemePreferences;
  pendingTaskCount: number;
}

export interface UserCredentialDto {
  id: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  status: CredentialStatus;
  uploadedAt: Date;
  reviewedAt: Date | null;
  rejectedAt: Date | null;
  rejectionReason: string | null;
}

export interface UserProfileDto {
  id: string;
  email: string;
  authProvider: AuthProvider;
  roles: UserRole;
  emailVerified: boolean;

  fullName: string;
  avatarUrl: string;
  tagline: string;
  bio: string;
  highlightedSkills?: string[];
  preferredLanguage: string;
  preferences: {
    theme: ThemePreferences;
  };

  isVerifiedMentor: boolean;
  isProUnlocked: boolean;
  reputationScore: number;
  averageRating: number;
  totalReviewsCount: number;
  sessionsCompleted: number;
  attendanceRate: number;
  averageAiScore: number;
  freeSessionCount: number;
  freeSessionTarget: number;

  credentials: UserCredentialDto[];
  createdAt: Date;
  updatedAt: Date;
}

export const toUserHomeDto = (user: IUserDocument, pendingTaskCount: number): UserHomeDto => ({
  fullName: user.fullName,
  roles: user.roles,
  avatarUrl: user.avatarUrl,
  isVerifiedMentor: user.isVerifiedMentor,
  isProUnlocked: user.isProUnlocked,
  reputationScore: user.reputationScore,
  freeSessionCount: user.freeSessionCount,
  freeSessionTarget: user.freeSessionTarget,
  preferredTheme: user.preferences.theme,
  sessionsCompleted: user.sessionsCompleted,
  averageAiScore: user.averageAiScore,
  pendingTaskCount
});

export const toUserProfileDto = (user: IUserDocument): UserProfileDto => ({
  id: user._id.toString(),
  email: user.email,
  authProvider: user.authProvider,
  roles: user.roles,
  emailVerified: user.emailVerified,

  fullName: user.fullName,
  avatarUrl: user.avatarUrl ?? "",
  tagline: user.tagline ?? "",
  bio: user.bio ?? "",
  highlightedSkills: user.highlightedSkils ?? [],
  preferredLanguage: user.preferredLanguage,
  preferences: {
    theme: user.preferences.theme
  },
  isVerifiedMentor: user.isVerifiedMentor,
  isProUnlocked: user.isProUnlocked,
  reputationScore: user.reputationScore,
  averageRating: user.averageRating,
  totalReviewsCount: user.totalReviewsCount,
  averageAiScore: user.averageAiScore,
  sessionsCompleted: user.sessionsCompleted,
  freeSessionCount: user.freeSessionCount,
  freeSessionTarget: user.freeSessionTarget,
  attendanceRate: user.attendanceRate,

  credentials: (user.credentials ?? []).map((cred) => ({
    id: cred._id ? cred._id.toString() : "",
    fileName: cred.fileName,
    fileSize: cred.fileSize,
    fileType: cred.fileType,
    fileUrl: cred.fileurl,
    status: cred.status,
    rejectedAt: cred.rejectedAt,
    rejectionReason: cred.rejectionReason,
    reviewedAt: cred.reviewedAt,
    uploadedAt: cred.uploadedAt
  })),
  createdAt: user.createdAt,
  updatedAt: user.updatedAt
});
