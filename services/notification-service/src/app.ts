import express from 'express'
import { EmailProvider } from './infrastructure/providers/email.provider.js'
import { ENV } from './infrastructure/config/env.js'
import { OtpEmailTemplate } from './infrastructure/templates/send-otp.template.js'
import { SendOtpEmailUseCase } from './application/use-cases/send-otp-email.use-case.js'
import { NotificationController } from './presentation/controller/notification.controller.js'
import { createNotificationRouter } from './presentation/routes/notification.routes.js'
import { errorMiddleware } from './presentation/middlewares/error.middleware.js'

const app = express()
app.use(express.json())

 const emailProvider = new EmailProvider({
    host:ENV.SMTP_HOST,
    port :ENV.SMTP_PORT,
    user:ENV.SMTP_USER,
    pass:ENV.SMTP_PASS,
    from:ENV.SMTP_FROM
})

const otpEmailTemplate = new OtpEmailTemplate()
const sendOtpEmailUseCase = new SendOtpEmailUseCase(emailProvider , otpEmailTemplate)
const notificationController = new NotificationController(sendOtpEmailUseCase)

app.get('/health',(_req,res)=>{
    res.status(200).json({success : true ,service : "notification service"})
})

app.use('/api/v1/notifications',createNotificationRouter(notificationController))
app.use(errorMiddleware)
export default app