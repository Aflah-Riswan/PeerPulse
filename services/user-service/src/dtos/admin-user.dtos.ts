import { IUserDocument } from "../models/user.models.js";
import { PaginatedAdminUsers, PaginationMeta } from "../types/admin.user.types.js";
import {
  AuthProvider,
  CredentialStatus,
  UserModerationStatus,
  UserRole
} from "../types/user.types.js";

export interface AdminUserModerationDto {
  status: UserModerationStatus;
  strikesCount: number;
  suspendedUntil: Date | null;
  adminNote: string | null;
}

export interface AdminUserResponseDto {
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
  moderation: AdminUserModerationDto;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaginatedAdminUsersResponseDto {
  users: AdminUserResponseDto[];
  pagination: PaginationMeta;
}

export const toAdminUserResponseDto = (user: IUserDocument): AdminUserResponseDto => ({
  id: user._id.toString(),
  fullName: user.fullName,
  email: user.email,
  avatarUrl: user.avatarUrl ?? "",
  roles: user.roles,
  emailVerified: user.emailVerified,
  isVerifiedMentor: user.isVerifiedMentor,
  isProUnlocked: user.isProUnlocked,
  reputationScore: user.reputationScore,
  averageRating: user.averageRating,
  sessionsCompleted: user.sessionsCompleted,
  moderation: {
    status: user.moderation?.status ?? UserModerationStatus.ACTIVE,
    strikesCount: user.moderation?.strikesCount ?? 0,
    suspendedUntil: user.moderation?.suspendedUntil ?? null,
    adminNote: user.moderation?.adminNote ?? null
  },
  createdAt: user.createdAt,
  updatedAt: user.updatedAt
});

export const toPaginatedAdminUserDto = (
  data: PaginatedAdminUsers
): PaginatedAdminUsersResponseDto => ({
  users: data.users.map(toAdminUserResponseDto),
  pagination: data.pagination
});

export interface AdminUserCredentialDto {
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

export interface AdminUserDetailsResponseDto extends AdminUserResponseDto {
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
  credentials: AdminUserCredentialDto[];
}

export const toAdminUserDetailResponseDto = (user: IUserDocument): AdminUserDetailsResponseDto => ({
  ...toAdminUserResponseDto(user),
  authProvider: user.authProvider,
  tagline: user.tagline ?? "",
  bio: user.bio ?? "",
  highlightedSkills: user.highlightedSkils ?? [],
  preferredLanguage: user.preferredLanguage,
  totalReviewsCount: user.totalReviewsCount,
  attendanceRate: user.attendanceRate,
  averageAiScore: user.averageAiScore,
  freeSessionCount: user.freeSessionCount,
  freeSessionTarget: user.freeSessionTarget,
  credentials: (user.credentials ?? []).map((cred) => ({
    fileName: cred.fileName,
    fileUrl: cred.fileurl,
    fileType: cred.fileType,
    fileSize: cred.fileSize,
    status: cred.status,
    uploadedAt: cred.uploadedAt,
    reviewedAt: cred.reviewedAt,
    rejectedAt: cred.rejectedAt,
    rejectionReason: cred.rejectionReason
  }))
});
