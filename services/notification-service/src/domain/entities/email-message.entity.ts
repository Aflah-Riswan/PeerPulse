export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface OtpEmailData {
  email: string;
  otp: string;
  expiresInMinutes: number;
}