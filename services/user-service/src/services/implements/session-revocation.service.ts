import type { Response } from "express";
import type { Redis } from "ioredis";
import { AUTH_ERROR_CODES, FORCE_LOGOUT_CHANNEL } from "../../constants/auth.constants.js";
import { IUserModeration, UserModerationStatus } from "../../types/moderation.types.js";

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

export const getModerationRestriction = (
  moderation?: IUserModeration | null
): {
  status: UserModerationStatus.SUSPENDED | UserModerationStatus.BANNED;
  code: RevocationCode;
  message: string;
} | null => {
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

export class SessionRevocationService {
  constructor(private readonly redis: Redis) {}

  private getKey(userId: string): string {
    return `auth:revoked:${userId}`;
  }

  async revokeUser(payload: RevocationPayload): Promise<void> {
    const key = this.getKey(payload.userId);
    const serialized = JSON.stringify({
      status: payload.status,
      code: payload.code,
      message: payload.message
    });

    if (payload.status === UserModerationStatus.SUSPENDED && payload.suspendedUntil) {
      const ttlSeconds = Math.max(
        1,
        Math.ceil((payload.suspendedUntil.getTime() - Date.now()) / 1000)
      );
      await this.redis.set(key, serialized, "EX", ttlSeconds);
    } else {
      await this.redis.set(key, serialized);
    }

    await this.redis.publish(FORCE_LOGOUT_CHANNEL, JSON.stringify(payload));
  }

  async getRevocation(userId: string): Promise<StoredRevocation | null> {
    const raw = await this.redis.get(this.getKey(userId));
    if (!raw) return null;
    return JSON.parse(raw) as StoredRevocation;
  }

  async clearRevocation(userId: string): Promise<void> {
    await this.redis.del(this.getKey(userId));
  }
}

class SseClientRegistry {
  private readonly clients = new Map<string, Set<Response>>();

  add(userId: string, res: Response): void {
    const existing = this.clients.get(userId) ?? new Set<Response>();
    existing.add(res);
    this.clients.set(userId, existing);
  }

  remove(userId: string, res: Response): void {
    const existing = this.clients.get(userId);
    if (!existing) return;
    existing.delete(res);
    if (existing.size === 0) {
      this.clients.delete(userId);
    }
  }

  emitForceLogout(payload: { userId: string; code: RevocationCode; message: string }): void {
    const userSockets = this.clients.get(payload.userId);
    if (!userSockets) return;

    const data = JSON.stringify({ code: payload.code, message: payload.message });
    for (const res of userSockets) {
      res.write(`event: force-logout\ndata: ${data}\n\n`);
      res.end();
    }
    this.clients.delete(payload.userId);
  }
}

export const sseClientRegistry = new SseClientRegistry();

export const startForceLogoutSubscriber = async (subscriber: Redis): Promise<void> => {
  await subscriber.subscribe(FORCE_LOGOUT_CHANNEL);
  subscriber.on("message", (channel, rawMessage) => {
    if (channel !== FORCE_LOGOUT_CHANNEL) return;
    try {
      const payload = JSON.parse(rawMessage) as {
        userId: string;
        code: RevocationCode;
        message: string;
      };
      sseClientRegistry.emitForceLogout(payload);
    } catch (err) {
      console.error("Failed to process force-logout event:", err);
    }
  });
};
