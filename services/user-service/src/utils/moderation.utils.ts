import { AUTH_ERROR_CODES } from "../constants/auth.constants.js";
import { IUserModeration, UserModerationStatus } from "../types/moderation.types.js";
import type { ModerationRestriction } from "../types/session-revocation.types.js";

export const getModerationRestriction = (
  moderation?: IUserModeration | null
): ModerationRestriction | null => {
  if (!moderation) return null;

  if (moderation.status === UserModerationStatus.BANNED) {
    return {
      status: UserModerationStatus.BANNED,
      code: AUTH_ERROR_CODES.ACCOUNT_BANNED,
      message: "Your account has been banned by an admin."
    };
  }

  if (moderation.status === UserModerationStatus.SUSPENDED) {
    const stillSuspended =
      !moderation.suspendedUntil || new Date(moderation.suspendedUntil) > new Date();
    if (stillSuspended) {
      return {
        status: UserModerationStatus.SUSPENDED,
        code: AUTH_ERROR_CODES.ACCOUNT_SUSPENDED,
        message: "Your account has been suspended by an admin."
      };
    }
  }

  return null;
};
