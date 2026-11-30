import  nodemailer, { type Transporter } from "nodemailer";
import type { IEmailProvider } from "../../application/interfaces/email-provider.interface.js";
import type { EmailMessage } from "../../domain/entities/email-message.entity.js";
import type { SmtpConfig } from "../types/smtp-config.type.js";





export class EmailProvider implements IEmailProvider {
    private readonly transporter: Transporter
    private readonly from : string
    constructor(config:SmtpConfig){
      this.from = config.from
      this.transporter = nodemailer.createTransport({
        host:config.host,
        port:config.port,
        secure:false,
        auth : {
            user : config.user,
            pass :config.pass
        }
      })
    }
    async send(message: EmailMessage): Promise<void> {
        await this.transporter.sendMail({
            from:this.from,
            to:message.to,
            subject:message.subject,
            text:message.text,
            html:message.html
        })
    }
}