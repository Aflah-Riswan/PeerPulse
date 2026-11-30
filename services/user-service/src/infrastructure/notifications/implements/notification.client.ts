import { env } from "../../../config/env.js";
import { AppError } from "../../../errors/app-errors.js";
import { SendOtpEmailPayload } from "../../../types/otp.types.js";
import { INotificationClient } from "../interface/notification.client.js";

export class NotificationClient implements INotificationClient {
  private readonly baseUrl: string;
  constructor(baseUrl = env.NOTIFICATION_SERVICE_URL) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    console.log(this.baseUrl);
  }
  async sendOtpEmail(payload: SendOtpEmailPayload): Promise<void> {
    console.log("reached here");
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}/internal/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(5000)
      });
      console.log(response);
    } catch (error) {
      console.log(error)
      throw new AppError("Notification service is unavailable", 503);
    }
    if (!response.ok) {
      const errorBody = await response.json().catch(() => null);
      console.error("Notification service 400 details:", errorBody);
      throw new AppError("Failed to send OTP email", 502);
      
    }
  }
}
