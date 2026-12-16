import { Router } from "express";
import { validate } from "../middlewares/validate.middleware.js";
import {
  forgotPasswordSchema,
  registerUserSchema,
  requestOtpSchema,
  resetPasswordSchema,
  verifyOtpSchema,
  verifyResetOtpSchema
} from "../validators/auth.validators.js";
import { AuthController } from "../controllers/implements/auth.controller.js";
import { AuthService } from "../services/implements/auth.service.js";
import { UserRepository } from "../repositories/implements/user.repository.js";
import { OtpRespository } from "../repositories/implements/otp.repository.js";
import { redisClient } from "../infrastructure/redis/redis.js";
import { NotificationClient } from "../infrastructure/notifications/implements/notification.client.js";
import { JwtTokenService } from "../services/implements/token.service.js";
import { UserSearchClient } from "../infrastructure/elasticsearch/implements/user-search.client.js";
import { esClient } from "../infrastructure/elasticsearch/elasticsearch.js";

const router = Router();
const userRepository = new UserRepository();
const otpRepository = new OtpRespository(redisClient);
const notificationClient = new NotificationClient();
const tokenService = new JwtTokenService();
const userSearchClient = new UserSearchClient(esClient);
const authService = new AuthService(
  userRepository,
  otpRepository,
  notificationClient,
  tokenService,
  userSearchClient
);
const authController = new AuthController(authService);
router.post("/request-otp", validate(requestOtpSchema), authController.requestOtp);
router.post("/resend-otp", validate(requestOtpSchema), authController.resendOtp);
router.post("/verify-otp", validate(verifyOtpSchema), authController.verifyOtp);
router.post("/register", validate(registerUserSchema), authController.register);
router.post("/forgot-password", validate(forgotPasswordSchema), authController.forgotPassword);
router.post("/verify-reset-otp", validate(verifyResetOtpSchema), authController.verifyResetOtp);
router.post("/reset-password", validate(resetPasswordSchema), authController.resetPassword);
router.post("/login", authController.login);
router.post("/refresh", authController.refreshToken);
router.get("/events", authController.events);
router.post("/logout", authController.logout);
export default router;
