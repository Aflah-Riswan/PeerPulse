import express, { type Express, type Request, type Response } from "express";
import { skillListingController } from "./container/session.container.js";
import type { ISkillListingController } from "./presentation/interfaces/skill-listing.controller.interface.js";
import { errorHandler } from "./presentation/middlewares/error.middleware.js";
import { createSkillListingRoutes } from "./presentation/routes/skill-listing.routes.js";

export const createSessionApp = (
  listingController: ISkillListingController = skillListingController
): Express => {
  const app = express();

  app.use(express.json());

  app.get("/health", (_req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      service: "session-service",
      message: "Session service is running"
    });
  });

  app.use("/api/v1/sessions/listings", createSkillListingRoutes(listingController));

  app.use(errorHandler);

  return app;
};

const app = createSessionApp();

export default app;
