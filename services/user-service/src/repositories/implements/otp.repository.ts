import { Redis } from "ioredis";
import { IOtpRepository } from "../interface/otp.repository.js";
import { OtpPurpose, OtpRecord } from "../../types/otp.types.js";

export class OtpRespository implements IOtpRepository {
  constructor(private readonly redis: Redis) {}
  private getOtpKey(email: string, purpose: OtpPurpose = "signup"): string {
    return `otp:${purpose}:${email}`;
  }

  private getCoolDownKey(email: string, purpose: OtpPurpose = "signup"): string {
    return `cooldown:${purpose}:${email}`;
  }

  private getVerifiedKey(email: string, purpose: OtpPurpose = "signup"): string {
    return `verified:${purpose}:${email}`;
  }

  async saveOtp(
    email: string,
    otpHash: string,
    ttlSeconds: number,
    purpose: OtpPurpose = "signup"
  ): Promise<void> {
    const key = this.getOtpKey(email, purpose);
    const record: OtpRecord = { otpHash, attempts: 0 };
    await this.redis.set(key, JSON.stringify(record), "EX", ttlSeconds);
  }

  async getOtp(email: string, purpose: OtpPurpose = "signup"): Promise<OtpRecord | null> {
    const raw = await this.redis.get(this.getOtpKey(email, purpose));
    return raw ? (JSON.parse(raw) as OtpRecord) : null;
  }

  async increamentAttempt(email: string, purpose: OtpPurpose = "signup"): Promise<number> {
    const key = this.getOtpKey(email, purpose);
    const raw = await this.redis.get(key);
    if (!raw) return 0;

    const record = JSON.parse(raw) as OtpRecord;
    record.attempts += 1;

    const ttl = await this.redis.ttl(key);
    if (ttl > 0) {
      await this.redis.set(key, JSON.stringify(record), "EX", ttl);
    }
    return record.attempts;
  }

  async setCoolDown(
    email: string,
    ttlSeconds: number,
    purpose: OtpPurpose = "signup"
  ): Promise<void> {
    await this.redis.set(this.getCoolDownKey(email, purpose), "1", "EX", ttlSeconds);
  }

  async deleteOtp(email: string, purpose: OtpPurpose = "signup"): Promise<void> {
    await this.redis.del(this.getOtpKey(email, purpose));
  }

  async isInCoolDown(email: string, purpose: OtpPurpose = "signup"): Promise<boolean> {
    const exists = await this.redis.exists(this.getCoolDownKey(email, purpose));
    return exists === 1;
  }

  async markEmailVerified(
    email: string,
    ttlSeconds: number,
    purpose: OtpPurpose = "signup"
  ): Promise<void> {
    await this.redis.set(this.getVerifiedKey(email, purpose), "1", "EX", ttlSeconds);
  }

  async isEmailVerified(email: string, purpose: OtpPurpose = "signup"): Promise<boolean> {
    const exists = await this.redis.exists(this.getVerifiedKey(email, purpose));
    return exists === 1;
  }

  async clearEmailVerified(email: string, purpose: OtpPurpose = "signup"): Promise<void> {
    await this.redis.del(this.getVerifiedKey(email, purpose));
  }
}
