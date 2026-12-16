import { Router } from "express";
import { UserSearchClient } from "../infrastructure/elasticsearch/implements/user-search.client.js";
import { esClient } from "../infrastructure/elasticsearch/elasticsearch.js";
import { AdminRepository } from "../repositories/implements/admin-user.repository.js";
import { S3StorageService } from "../infrastructure/storage/implements/s3-storage.service.js";
import { AdminUserService } from "../services/implements/admin-users.service.js";
import { AdminUserController } from "../controllers/implements/admin-user.controller.js";
import { JwtTokenService } from "../services/implements/token.service.js";
import { authorize, createAuthenticateMiddleware } from "../middlewares/auth.middleware.js";
import { USER_ROLES } from "../constants/auth.constants.js";
import { redisClient } from "../infrastructure/redis/redis.js";
import { SessionRevocationService } from "../services/implements/session-revocation.service.js";

const router = Router();
const userSearchClient = new UserSearchClient(esClient);
const adminRepository = new AdminRepository(userSearchClient);
const storageService = new S3StorageService();
const sessionRevocationService = new SessionRevocationService(redisClient);
const adminUserService = new AdminUserService(
  adminRepository,
  storageService,
  sessionRevocationService
);
const adminUserController = new AdminUserController(adminUserService);

const tokenService = new JwtTokenService();
const authenticate = createAuthenticateMiddleware(tokenService, sessionRevocationService);

router.get("/users", authenticate, authorize(USER_ROLES.ADMIN), adminUserController.getAllUsers);
router.get(
  "/dashboard",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  adminUserController.getDashboard
);
router.get(
  "/users/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  adminUserController.getUserById
);
router.patch(
  "/users/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  adminUserController.updateUser
);
router.post(
  "/users/:id/moderation",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  adminUserController.applyModerationAction
);
router.patch(
  "/users/:id/credentials/:credentialId",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  adminUserController.reviewCredential
);
router.delete(
  "/users/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  adminUserController.deleteUser
);

export default router;
