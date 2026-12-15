import { ModerationHistoryDocument } from "../models/moderationHistory.models.js";
import { IUserDocument } from "../models/user.models.js";
import {
  AdminDashboardRawData,
  DailyUserGrowthPoint,
  PaginatedAdminUsers,
  PaginationMeta
} from "../types/admin.user.types.js";
import { ModerationAction, UserModerationStatus } from "../types/moderation.types.js";
import { UserActiveSession } from "../types/session.types.js";
import { AuthProvider, CredentialStatus, UserRole } from "../types/user.types.js";

export interface AdminUserModerationDto {
  status: UserModerationStatus;
  strikesCount: number;
  suspendedUntil: Date | null;
  suspendCreatedAt: Date | null;
  adminNote: string | null;
}

export interface ModerationHistoryItemDto {
  id: string;
  userId: string;
  action: ModerationAction;
  reason: string;
  createdAt: Date;
}

export interface AdminUserStatsDto {
  spent: number;
  earned: number;
  oneStarReviews: number;
  completionRate: number;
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
  walletBalance: number;
  moderation: AdminUserModerationDto;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaginatedAdminUsersResponseDto {
  users: AdminUserResponseDto[];
  pagination: PaginationMeta;
}

export interface AdminUserCredentialDto {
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
  stats: AdminUserStatsDto;
  activeContent: UserActiveSession[];
  moderationHistory: ModerationHistoryItemDto[];
}

export const toModerationHistoryItemDto = (
  entry: ModerationHistoryDocument
): ModerationHistoryItemDto => ({
  id: entry._id.toString(),
  userId: entry.userId.toString(),
  action: entry.action,
  reason: entry.reason,
  createdAt: entry.createdAt
});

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
  averageRating: user.averageRating ?? 0,
  sessionsCompleted: user.sessionsCompleted ?? 0,
  walletBalance: 0,
  moderation: {
    status: user.moderation?.status ?? UserModerationStatus.ACTIVE,
    strikesCount: user.moderation?.strikesCount ?? 0,
    suspendedUntil: user.moderation?.suspendedUntil ?? null,
    suspendCreatedAt: user.moderation?.suspendCreatedAt ?? null,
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

export const toAdminUserDetailResponseDto = (
  user: IUserDocument,
  moderationHistory: ModerationHistoryDocument[] = []
): AdminUserDetailsResponseDto => ({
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
    id: cred._id ? cred._id.toString() : "",
    fileName: cred.fileName,
    fileUrl: cred.fileurl,
    fileType: cred.fileType,
    fileSize: cred.fileSize,
    status: cred.status,
    uploadedAt: cred.uploadedAt,
    reviewedAt: cred.reviewedAt,
    rejectedAt: cred.rejectedAt,
    rejectionReason: cred.rejectionReason
  })),
  stats: {
    spent: 0,
    earned: 0,
    oneStarReviews: 0,
    completionRate: 0
  },
  activeContent: [],
  moderationHistory: moderationHistory.map(toModerationHistoryItemDto)
});

export interface PendingVerificationDto {
  userId: string;
  fullName: string;
  email: string;
  avatarUrl: string;
  joinedAt: Date;
  submittedAt: Date;
  highlightedSkills: string[];
  documents: AdminUserCredentialDto[];
}

export interface AdminDashboardResponseDto {
  metrics: {
    totalUsers: number;
    newUsersThisWeek: number;
    verifiedMentorsCount: number;
    suspendedUsersCount: number;
    bannedUsersCount: number;
    pendingVerificationsCount: number;
    platformRevenue: number;
    activeLiveSessions: number;
    actionRequiredCount: number;
  };
  userGrowth: {
    totalLast30Days: number;
    growthPercent: number;
    avgPerDay: number;
    peakCount: number;
    series: DailyUserGrowthPoint[];
  };
  pendingVerifications: PendingVerificationDto[];
}

const mapCredential = (cred: IUserDocument["credentials"][number]): AdminUserCredentialDto => ({
  id: cred._id ? cred._id.toString() : "",
  fileName: cred.fileName,
  fileUrl: cred.fileurl,
  fileType: cred.fileType,
  fileSize: cred.fileSize,
  status: cred.status,
  uploadedAt: cred.uploadedAt,
  reviewedAt: cred.reviewedAt,
  rejectedAt: cred.rejectedAt,
  rejectionReason: cred.rejectionReason
});

export const toAdminDashboardDto = (
  raw: AdminDashboardRawData,
  startDateUtc: Date
): AdminDashboardResponseDto => {
  const rowMap = new Map(raw.growthRows.map((row) => [row._id, row]));
  const series: DailyUserGrowthPoint[] = [];

  for (let i = 0; i < 30; i += 1) {
    const day = new Date(startDateUtc);
    day.setUTCDate(startDateUtc.getUTCDate() + i);
    const key = day.toISOString().slice(0, 10);
    const found = rowMap.get(key);
    series.push({
      date: key,
      registrations: found?.registrations ?? 0,
      verifiedMentors: found?.verifiedMentors ?? 0
    });
  }

  const totalLast30Days = series.reduce((sum, p) => sum + p.registrations, 0);
  const baseline = raw.totalUsers - totalLast30Days;
  const growthPercent =
    baseline > 0
      ? Number(((totalLast30Days / baseline) * 100).toFixed(1))
      : totalLast30Days > 0
        ? 100
        : 0;
  const avgPerDay = Number((totalLast30Days / 30).toFixed(1));
  const peakCount = Math.max(0, ...series.map((p) => p.registrations));

  const pendingVerifications: PendingVerificationDto[] = raw.pendingVerificationUsers.map(
    (user) => {
      const pendingDocs = (user.credentials ?? []).filter(
        (cred) => cred.status === CredentialStatus.PENDING
      );
      const latestUpload = pendingDocs.reduce<Date>(
        (latest, doc) => (doc.uploadedAt > latest ? doc.uploadedAt : latest),
        user.createdAt
      );
      return {
        userId: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        avatarUrl: user.avatarUrl ?? "",
        joinedAt: user.createdAt,
        submittedAt: latestUpload,
        highlightedSkills: user.highlightedSkils ?? [],
        documents: pendingDocs.map(mapCredential)
      };
    }
  );

  return {
    metrics: {
      totalUsers: raw.totalUsers,
      newUsersThisWeek: raw.newUsersThisWeek,
      verifiedMentorsCount: raw.verifiedMentorsCount,
      suspendedUsersCount: raw.suspendedUsersCount,
      bannedUsersCount: raw.bannedUsersCount,
      pendingVerificationsCount: raw.pendingVerificationsCount,
      platformRevenue: 0,
      activeLiveSessions: 0,
      actionRequiredCount: raw.pendingVerificationsCount
    },
    userGrowth: {
      totalLast30Days,
      growthPercent,
      avgPerDay,
      peakCount,
      series
    },
    pendingVerifications
  };
};
