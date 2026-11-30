import type { IEmailProvider } from "../interfaces/email-provider.interface.js";

import type { SendOtpEmailDto } from "../dto/send-otp-email.dto.js";
import type { IOtpEmailTemplate } from "../interfaces/otp-template.interface.js";


export interface ISendOtpEmailUseCase {
  execute(input: SendOtpEmailDto): Promise<void>;
}

export class SendOtpEmailUseCase implements ISendOtpEmailUseCase {
  constructor(
    private readonly emailProvider: IEmailProvider,
    private readonly otpEmailTemplate: IOtpEmailTemplate
  ) {}

  async execute(input: SendOtpEmailDto): Promise<void> {
    const rendered = this.otpEmailTemplate.render({
      email: input.email,
      otp: input.otp,
      expiresInMinutes: input.expiresInMinutes,
    });

    await this.emailProvider.send({
      to: input.email,
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
    });
  }
}