import express, { type Request, type Response } from "express";
import { errorHandler } from "./presentation/middlewares/error.middleware.js";

const app = express();

app.use(express.json());

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    service: "session-service",
    message: "Session service is running"
  });
});

app.use(errorHandler);

export default app;
