import type { Request, Response, NextFunction } from 'express';
import type { INotificationController } from '../interfaces/notification.controller.interface.js';
import type { ISendOtpEmailUseCase } from '../../application/use-cases/send-otp-email.use-case.js';
import { sendOtpEmailSchema } from '../validators/send-otp-email.validator.js';

export class NotificationController implements INotificationController {
  constructor(private readonly sendOtpEmailUseCase: ISendOtpEmailUseCase) {}
  sendOtpEmail = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const dto = sendOtpEmailSchema.parse(req.body);
      await this.sendOtpEmailUseCase.execute(dto);
      res.status(200).json({
        success: true,
        message: 'OTP email sent successfully',
      });
    } catch (error) {
        next(error)
    }
  };
}
