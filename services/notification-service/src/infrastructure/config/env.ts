import 'dotenv/config';

export const ENV = {
  SMTP_HOST: String(process.env.SMTP_HOST),
  SMTP_PORT: Number(process.env.SMTP_PORT),
  SMTP_USER: String(process.env.SMTP_USER),
  SMTP_PASS: String(process.env.SMTP_PASS),
  SMTP_FROM: String(process.env.SMTP_FROM),
  PORT: Number(process.env.PORT || 4000),
  RABBITMQ_URL: String(process.env.RABBITMQ_URL ?? 'amqp://localhost:5672'),
  RABBITMQ_OTP_QUEUE: String(
    process.env.RABBITMQ_OTP_QUEUE ?? 'notification.send_otp_email.rpc',
  ),
  RABBITMQ_PREFETCH: Number(process.env.RABBITMQ_PREFETCH || 10),
};
