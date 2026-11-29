import type {
  IOtpEmailTemplate,
  RenderedEmailTemplate,
} from '../../application/interfaces/otp-template.interface.js';
import type { OtpEmailData } from '../../domain/entities/email-message.entity.js';

export class OtpEmailTemplate implements IOtpEmailTemplate {
  render(data: OtpEmailData): RenderedEmailTemplate {
    const subject = 'Your PeerPulse Verification Code';
    const text = [
      'PeerPulse Verification Code',
      `Your Otp code is : ${data.otp}`,
      `This code will expires in ${data.expiresInMinutes} minutes`,
    ].join('\n\n');

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>PeerPulse Verification</h2>
        <p>Use the following code to verify your email address:</p>
        <p style="font-size: 28px; font-weight: bold; letter-spacing: 6px;">${data.otp}</p>
        <p>This code expires in <strong>${data.expiresInMinutes} minutes</strong>.</p>
        <p style="color: #666; font-size: 12px;">If you did not request this, you can ignore this email.</p>
      </div>
    `;
    return  { subject , html , text}
  }
}
