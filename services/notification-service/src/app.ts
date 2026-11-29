import { EmailProvider } from './infrastructure/providers/email.provider.js'
import { ENV } from './infrastructure/config/env.js'

export const emailProvider = new EmailProvider({
    host:ENV.SMTP_HOST,
    port :ENV.SMTP_PORT,
    user:ENV.SMTP_USER,
    pass:ENV.SMTP_PASS,
    from:ENV.SMTP_FROM
})