import type { EmailMessage } from "../../domain/entities/email-message.entity.js";


export interface IEmailProvider {
  send(message: EmailMessage): Promise<void>;
}