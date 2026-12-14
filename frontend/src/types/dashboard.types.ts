import type { AdminUserCredential } from "./admin.types";

export type AdminNavKey =
  | "dashboard"
  | "users"
  | "circles"
  | "offers"
  | "transactions"
  | "disputes"
  | "settings"
  | "profile";

export interface TopEarnerItem {
  rank: number;
  name: string;
  role: string;
  avatar: string;
  earned: string;
}

export interface DisputeCaseItem {
  id: number;
  student: string;
  mentor: string;
  room: string;
  date: string;
  time: string;
  duration: string;
  amount: string;
  studentReport: string;
  aiTitle: string;
  aiDesc: string;
}

export interface VerificationDocItem {
  name: string;
  format: string;
  size: string;
}

export interface VerificationRequestItem {
  id: number;
  name: string;
  avatar: string;
  submittedAgo: string;
  docsSummary: string;
  topSkills: string[];
  dateJoined: string;
  skills: string[];
  docs: VerificationDocItem[];
}

export interface PayoutAlertItem {
  id: number;
  student: string;
  studentAvatar: string;
  mentor: string;
  mentorAvatar: string;
  amount: string;
  rating: string;
  starsCount: number;
  feedback: string;
  duration: string;
  date: string;
  time: string;
  status: string;
  roomId: string;
}

export interface DailyUserGrowthPoint {
  date: string;
  registrations: number;
  verifiedMentors: number;
}

export interface PendingVerificationItem {
  userId: string;
  fullName: string;
  email: string;
  avatarUrl: string;
  joinedAt: string;
  submittedAt: string;
  highlightedSkills: string[];
  documents: AdminUserCredential[];
}

export interface AdminDashboardMetrics {
  totalUsers: number;
  newUsersThisWeek: number;
  verifiedMentorsCount: number;
  suspendedUsersCount: number;
  bannedUsersCount: number;
  pendingVerificationsCount: number;
  platformRevenue: number;
  activeLiveSessions: number;
  actionRequiredCount: number;
}

export interface AdminDashboardUserGrowth {
  totalLast30Days: number;
  growthPercent: number;
  avgPerDay: number;
  peakCount: number;
  series: DailyUserGrowthPoint[];
}

export interface AdminDashboardData {
  metrics: AdminDashboardMetrics;
  userGrowth: AdminDashboardUserGrowth;
  pendingVerifications: PendingVerificationItem[];
}