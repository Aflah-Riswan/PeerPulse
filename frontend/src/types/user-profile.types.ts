import type { UserRole } from "./user.types";

export type ThemePreferences = "dark" | "light" | "system";
export type AuthProvider = "google" | "local";
export type CredentialStatus = "pending" | "approved" | "rejected";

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

export interface UserHomeResponseData {
  user: UserHomeDto;
}

export interface UserCredentialDto {
  id: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  status: CredentialStatus;
  uploadedAt: string;
  reviewedAt: string | null;
  rejectedAt: string | null;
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
  createdAt: string;
  updatedAt: string;
}

export interface UserProfileResponseData {
  user: UserProfileDto;
}

export interface UpdateUserProfilePayload {
  fullName?: string;
  avatarUrl?: string;
  tagline?: string;
  bio?: string;
  highlightedSkills?: string[];
  preferredLanguage?: string;
  preferences?: {
    theme?: ThemePreferences;
  };
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}