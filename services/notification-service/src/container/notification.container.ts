import { SendOtpEmailUseCase } from '../application/use-cases/send-otp-email.use-case.js';
import { ENV } from '../infrastructure/config/env.js';
import { RabbitMQConnection } from '../infrastructure/messaging/rabbitmq.connection.js';
import { EmailProvider } from '../infrastructure/providers/email.provider.js';
import { OtpEmailTemplate } from '../infrastructure/templates/send-otp.template.js';
import { OtpEmailRpcConsumer } from '../presentation/consumers/otp-email.consumer.js';
import { NotificationController } from '../presentation/controller/notification.controller.js';
import { OtpRpcErrorMapper } from '../presentation/mappers/otp-rpc-error.mapper.js';

const emailProvider = new EmailProvider({
  host: ENV.SMTP_HOST,
  port: ENV.SMTP_PORT,
  user: ENV.SMTP_USER,
  pass: ENV.SMTP_PASS,
  from: ENV.SMTP_FROM,
});

const otpEmailTemplate = new OtpEmailTemplate();
const sendOtpEmailUseCase = new SendOtpEmailUseCase(
  emailProvider,
  otpEmailTemplate,
);

export const notificationController = new NotificationController(
  sendOtpEmailUseCase,
);

export const rabbitConnection = new RabbitMQConnection(ENV.RABBITMQ_URL);
const otpRpcErrorMapper = new OtpRpcErrorMapper();

export const otpEmailConsumer = new OtpEmailRpcConsumer(
  rabbitConnection,
  ENV.RABBITMQ_OTP_QUEUE,
  ENV.RABBITMQ_PREFETCH,
  sendOtpEmailUseCase,
  otpRpcErrorMapper,
);
