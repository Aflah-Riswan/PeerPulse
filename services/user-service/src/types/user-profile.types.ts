import { ThemePreferences, UserRole } from "./user.types.js";

export interface UserHomeData {
  fullName: string;
  avatarUrl: string;
  isverifiedMentor: boolean;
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

export interface UpdateUserProfileInput {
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
