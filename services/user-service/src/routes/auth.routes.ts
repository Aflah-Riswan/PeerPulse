import { Router } from "express";
import { validate } from "../middlewares/validate.middleware.js";
import {
  registerUserSchema,
  requestOtpSchema,
  verifyOtpSchema
} from "../validators/auth.validators.js";
import { AuthController } from "../controllers/implements/auth.controller.js";
import { AuthService } from "../services/implements/auth.service.js";
import { UserRepository } from "../repositories/implements/user.repository.js";
import { OtpRespository } from "../repositories/implements/otp.repository.js";
import { redisClient } from "../infrastructure/redis/redis.js";
import { ConsoleNotificationPublisher } from "../infrastructure/notifications/console-notification.publisher.js";

const router = Router();
const userRepository = new UserRepository();
const otpRepository = new OtpRespository(redisClient);
const notificationPublisher = new ConsoleNotificationPublisher();
const authService = new AuthService(userRepository, otpRepository, notificationPublisher);
const authController = new AuthController(authService);
router.post("/request-otp", validate(requestOtpSchema), authController.requestOtp);
router.post("/resend-otp", validate(requestOtpSchema), authController.requestOtp);
router.post("/verify-otp", validate(verifyOtpSchema), authController.verifyOtp);
router.post("/register", validate(registerUserSchema), authController.register);

export default router;
