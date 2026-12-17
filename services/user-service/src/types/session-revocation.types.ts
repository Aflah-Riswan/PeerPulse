import { AUTH_ERROR_CODES } from "../constants/auth.constants.js";
import { UserModerationStatus } from "./moderation.types.js";

export type RevocationCode =
  | typeof AUTH_ERROR_CODES.ACCOUNT_SUSPENDED
  | typeof AUTH_ERROR_CODES.ACCOUNT_BANNED
  | typeof AUTH_ERROR_CODES.ACCOUNT_DELETED;

export interface RevocationPayload {
  userId: string;
  status: UserModerationStatus.SUSPENDED | UserModerationStatus.BANNED | "deleted";
  code: RevocationCode;
  message: string;
  suspendedUntil?: Date | null | undefined;
}

export interface StoredRevocation {
  status: string;
  code: RevocationCode;
  message: string;
}

export interface ModerationRestriction {
  status: UserModerationStatus.SUSPENDED | UserModerationStatus.BANNED;
  code: RevocationCode;
  message: string;
}

export interface ForceLogoutEventPayload {
  userId: string;
  code: RevocationCode;
  message: string;
}
