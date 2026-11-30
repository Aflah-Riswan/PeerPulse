import { SendOtpEmailPayload } from "../../../types/otp.types.js";

export interface INotificationClient {
  sendOtpEmail(payload: SendOtpEmailPayload): Promise<void>;
}
