export type UserModerationStatus = "active" | "suspended" | "banned";
export type ModerationAction = "warning" | "suspended" | "activated" | "banned";

export interface AdminUserModeration {
  status: UserModerationStatus;
  strikesCount: number;
  suspendedUntil: string | null;
  suspendCreatedAt: string | null;
  adminNote: string | null;
}

export interface ModerationHistoryItem {
  id: string;
  userId: string;
  action: ModerationAction;
  reason: string;
  createdAt: string;
}

export interface ApplyModerationPayload {
  action: ModerationAction;
  reason: string;
  suspendedUntil?: string;
}