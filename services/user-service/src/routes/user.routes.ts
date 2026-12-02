import { Router } from "express";
import { UserController } from "../controllers/implements/user.controller.js";
import { createAuthenticateMiddleware } from "../middlewares/auth.middleware.js";
import { UserRepository } from "../repositories/implements/user.repository.js";
import { JwtTokenService } from "../services/implements/token.service.js";
import { UserService } from "../services/implements/user.service.js";

const router = Router();
const userRepository = new UserRepository();
const userService = new UserService(userRepository);
const userController = new UserController(userService);

const tokenService = new JwtTokenService();
const authenticate = createAuthenticateMiddleware(tokenService);
router.get("/home", authenticate, userController.getHome);

export default router;
