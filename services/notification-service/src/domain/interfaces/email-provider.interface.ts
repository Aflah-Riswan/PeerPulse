import type { EmailMessage } from "../entities/email-message.entity.js";


export interface IEmailProvider {
  send(message: EmailMessage): Promise<void>;
}