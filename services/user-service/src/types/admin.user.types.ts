import { IUserDocument } from "../models/user.models.js";
import { ModerationAction, UserModerationStatus } from "./moderation.types.js";
import { UserRole } from "./user.types.js";

export type AdminUserSortField =
  "createdAt" | "fullName" | "reputationScore" | "sessionsCompleted" | "averageRating";

export type SortOrder = "asc" | "desc";

export interface AdminUserQueryParams {
  page: number;
  limit: number;
  search?: string;
  role?: UserRole;
  status?: UserModerationStatus;
  isVerifiedMentor?: boolean;
  sortBy?: AdminUserSortField;
  sortOrder?: SortOrder;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}
export interface PaginatedAdminUsers {
  users: IUserDocument[];
  pagination: PaginationMeta;
}

export interface AdminUserModerationUpdateInput {
  adminNote?: string | null;
}

export interface AdminUpdateUserInput {
  fullName?: string;
  roles?: UserRole;
  isVerifiedMentor?: boolean;
  isProUnlocked?: boolean;
  moderation?: AdminUserModerationUpdateInput;
}

export interface ApplyModerationActionInput {
  action: ModerationAction;
  reason: string;
  suspendedUntil?: Date;
}

export interface ModerationUserUpdate {
  status?: UserModerationStatus;
  suspendedUntil?: Date | null;
  suspendCreatedAt?: Date | null;
  incrementStrikes?: boolean;
}

export interface DailyUserGrowthPoint {
  date: string;
  registrations: number;
  verifiedMentors: number;
}
export interface AdminDashboardRawData {
  totalUsers: number;
  newUsersThisWeek: number;
  verifiedMentorsCount: number;
  suspendedUsersCount: number;
  bannedUsersCount: number;
  pendingVerificationsCount: number;
  pendingVerificationUsers: IUserDocument[];
  growthRows: Array<{
    _id: string;
    registrations: number;
    verifiedMentors: number;
  }>;
}
