import cors from "cors";
import express, { type Request, type Response } from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import { globalRateLimiter } from "./middlewares/rate-limit.middleware.js";
import { requestContextMiddleware } from "./middlewares/request-id.middleware.js";
import gatewayRoutes from "./routes/gateway.routes.js";

const app = express();

app.set("trust proxy", 1);
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true
  })
);
app.use(requestContextMiddleware);
app.use(globalRateLimiter);

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    service: "api-gateway",
    message: "API Gateway is running"
  });
});

app.use("/api/v1", gatewayRoutes);

app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

app.use(errorHandler);

export default app;
