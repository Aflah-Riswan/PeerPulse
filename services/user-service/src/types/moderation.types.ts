import { Types } from "mongoose";

export enum UserModerationStatus {
  ACTIVE = "active",
  SUSPENDED = "suspended",
  BANNED = "banned"
}

export interface IUserModeration {
  status: UserModerationStatus;
  strikesCount: number;
  suspendedUntil?: Date | null;
  suspendCreatedAt?: Date | null;
  adminNote?: string | null;
}

export enum ModerationAction {
  WARNING = "warning",
  SUSPENDED = "suspended",
  ACTIVATED = "activated",
  BANNED = "banned"
}
export interface IModerationHistory {
  userId: Types.ObjectId;
  action: ModerationAction;
  reason: string;
  createdAt: Date;
}
