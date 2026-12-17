import type { Redis } from "ioredis";
import { FORCE_LOGOUT_CHANNEL } from "../../constants/auth.constants.js";
import { UserModerationStatus } from "../../types/moderation.types.js";
import type { RevocationPayload, StoredRevocation } from "../../types/session-revocation.types.js";
import type { ISessionRevocationService } from "../interfaces/session-revocation.service.interface.js";

export class SessionRevocationService implements ISessionRevocationService {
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
