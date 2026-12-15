import type { PaginationMeta, SortOrder } from "./common.types";
import type {
  AdminUserModeration,
  ModerationHistoryItem,
  UserModerationStatus,
} from "./moderation.types";
import type { UserRole } from "./user.types";

export type AuthProvider = "google" | "local";
export type CredentialStatus = "pending" | "approved" | "rejected";
export type SessionStatus = "active" | "pending" | "completed" | "deleted";
export type SessionType = "offer" | "request";
export type AdminUserSortField =
  | "createdAt"
  | "fullName"
  | "reputationScore"
  | "sessionsCompleted"
  | "averageRating";

export interface AdminUserStats {
  spent: number;
  earned: number;
  oneStarReviews: number;
  completionRate: number;
}

export interface UserActiveSession {
  sessionId: string;
  sessionTitle: string;
  sessionType: SessionType;
  sessionPrice: number;
  sessionStatus: SessionStatus;
}

export interface AdminUserCredential {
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

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string;
  roles: UserRole;
  emailVerified: boolean;
  isVerifiedMentor: boolean;
  isProUnlocked: boolean;
  reputationScore: number;
  averageRating: number;
  sessionsCompleted: number;
  walletBalance: number;
  moderation: AdminUserModeration;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserDetails extends AdminUser {
  authProvider: AuthProvider;
  tagline: string;
  bio: string;
  highlightedSkills: string[];
  preferredLanguage: string;
  totalReviewsCount: number;
  attendanceRate: number;
  averageAiScore: number;
  freeSessionCount: number;
  freeSessionTarget: number;
  credentials: AdminUserCredential[];
  stats: AdminUserStats;
  activeContent: UserActiveSession[];
  moderationHistory: ModerationHistoryItem[];
}

export interface PaginatedAdminUsersData {
  users: AdminUser[];
  pagination: PaginationMeta;
}

export interface AdminUserQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole;
  status?: UserModerationStatus;
  isVerifiedMentor?: boolean;
  sortBy?: AdminUserSortField;
  sortOrder?: SortOrder;
}

export interface AdminUpdateUserPayload {
  fullName?: string;
  roles?: UserRole;
  isVerifiedMentor?: boolean;
  isProUnlocked?: boolean;
  moderation?: {
    adminNote?: string | null;
  };
}

export interface ReviewCredentialPayload {
  action: "approve" | "reject";
  rejectionReason?: string;
}
