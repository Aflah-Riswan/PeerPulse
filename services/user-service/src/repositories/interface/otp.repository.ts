import { OtpPurpose, OtpRecord } from "../../types/otp.types.js";

export interface IOtpRepository {
  saveOtp(email: string, otpHash: string, ttlSeconds: number, purpose?: OtpPurpose): Promise<void>;
  getOtp(email: string, purpose?: OtpPurpose): Promise<OtpRecord | null>;
  increamentAttempt(email: string, purpose?: OtpPurpose): Promise<number>;
  setCoolDown(email: string, ttlSeconds: number, purpose?: OtpPurpose): Promise<void>;
  deleteOtp(email: string, purpose?: OtpPurpose): Promise<void>;
  isInCoolDown(email: string, purpose?: OtpPurpose): Promise<boolean>;
  markEmailVerified(email: string, ttlSeconds: number, purpose?: OtpPurpose): Promise<void>;
  isEmailVerified(email: string, purpose?: OtpPurpose): Promise<boolean>;
  clearEmailVerified(email: string, purpose?: OtpPurpose): Promise<void>;
}
