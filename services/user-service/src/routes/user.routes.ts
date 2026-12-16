import { Router } from "express";
import { UserController } from "../controllers/implements/user.controller.js";
import { createAuthenticateMiddleware } from "../middlewares/auth.middleware.js";
import { UserRepository } from "../repositories/implements/user.repository.js";
import { JwtTokenService } from "../services/implements/token.service.js";
import { UserService } from "../services/implements/user.service.js";
import { UserSearchClient } from "../infrastructure/elasticsearch/implements/user-search.client.js";
import { esClient } from "../infrastructure/elasticsearch/elasticsearch.js";
import { validate } from "../middlewares/validate.middleware.js";
import { changePasswordSchema, updateProfileSchema } from "../validators/user.validators.js";
import { S3StorageService } from "../infrastructure/storage/implements/s3-storage.service.js";
import {
  uploadAvatarMiddleware,
  uploadCredentialsMiddleware
} from "../middlewares/upload.middleware.js";
import { redisClient } from "../infrastructure/redis/redis.js";
import { SessionRevocationService } from "../services/implements/session-revocation.service.js";

const router = Router();
const userRepository = new UserRepository();
const storageService = new S3StorageService();
const userSearchClient = new UserSearchClient(esClient);
const userService = new UserService(userRepository, userSearchClient, storageService);
const userController = new UserController(userService);
const tokenService = new JwtTokenService();
const sessionRevocationService = new SessionRevocationService(redisClient);
const authenticate = createAuthenticateMiddleware(tokenService, sessionRevocationService);
router.get("/home", authenticate, userController.getHome);
router.get("/profile", authenticate, userController.getUserProfile);
router.patch(
  "/profile",
  authenticate,
  validate(updateProfileSchema),
  userController.updateUserProfile
);
router.patch(
  "/password",
  authenticate,
  validate(changePasswordSchema),
  userController.changePassword
);
router.post("/profile/avatar", authenticate, uploadAvatarMiddleware, userController.uploadAvatar);
router.post(
  "/profile/credentials",
  authenticate,
  uploadCredentialsMiddleware,
  userController.uploadCredentials
);
router.delete("/profile/credentials/:credentialId", authenticate, userController.deleteCredential);

export default router;
