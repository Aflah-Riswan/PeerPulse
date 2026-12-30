import { Router } from "express";
import { env } from "../config/env.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import { createServiceProxy } from "../middlewares/proxy.middleware.js";
import { authRateLimiter } from "../middlewares/rate-limit.middleware.js";

const router = Router();

const userServiceProxy = createServiceProxy({
  serviceName: "user-service",
  target: env.USER_SERVICE_URL
});

const authSseProxy = createServiceProxy({
  serviceName: "user-service (sse)",
  target: env.USER_SERVICE_URL,
  proxyTimeoutMs: 0
});

export const chatServiceProxy = createServiceProxy({
  serviceName: "chat-service",
  target: env.CHAT_SERVICE_URL,
  ws: true
});

export const sessionServiceProxy = createServiceProxy({
  serviceName: "session-service",
  target: env.SESSION_SERVICE_URL,
  ws: true
});

const circleServiceProxy = createServiceProxy({
  serviceName: "circle-service",
  target: env.CIRCLE_SERVICE_URL
});

router.post("/auth/request-otp", authRateLimiter, userServiceProxy);
router.post("/auth/resend-otp", authRateLimiter, userServiceProxy);
router.post("/auth/login", authRateLimiter, userServiceProxy);
router.post("/auth/forgot-password", authRateLimiter, userServiceProxy);
router.get("/auth/events", authSseProxy);
router.use("/auth", userServiceProxy);

router.use("/users", authenticate, userServiceProxy);
router.use("/sessions", authenticate, sessionServiceProxy);
router.use("/chats", authenticate, chatServiceProxy);
router.use("/circles", authenticate, circleServiceProxy);

router.use("/admin/dashboard", authenticate, authorize("admin"), userServiceProxy);
router.use("/admin/users", authenticate, authorize("admin"), userServiceProxy);
router.use("/admin/sessions", authenticate, authorize("admin"), sessionServiceProxy);
router.use("/admin/chats", authenticate, authorize("admin"), chatServiceProxy);
router.use("/admin/circles", authenticate, authorize("admin"), circleServiceProxy);

export default router;
