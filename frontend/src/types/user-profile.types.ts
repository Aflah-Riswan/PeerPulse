import type { UserRole } from "./user.types";

export type ThemePreferences = 'dark' | 'light' | 'system'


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
    user : UserHomeDto
}