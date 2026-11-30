import type { OtpEmailData } from "../entities/email-message.entity.js";


export interface RenderedEmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export interface IOtpEmailTemplate {
  render(data: OtpEmailData): RenderedEmailTemplate;
}