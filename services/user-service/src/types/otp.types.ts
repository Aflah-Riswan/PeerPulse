export interface OtpRecord {
  otpHash: string;
  attempts: number;
}

export interface SendOtpEmailPayload {
  email: string;
  otp: string;
  expiresInMinutes: number;
}

export type OtpPurpose = "signup" | "reset";
