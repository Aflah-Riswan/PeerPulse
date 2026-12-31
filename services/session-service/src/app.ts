import express, { type Express, type Request, type Response } from "express";
import {
  myLearningsController,
  myTeachingsController,
  sessionBookingController,
  skillCategoryController,
  skillListingController
} from "./container/session.container.js";
import type { IMyLearningsController } from "./presentation/interfaces/my-learnings.controller.interface.js";
import type { IMyTeachingsController } from "./presentation/interfaces/my-teachings.controller.interface.js";
import type { ISessionBookingController } from "./presentation/interfaces/session-booking.controller.interface.js";
import type { ISkillCategoryController } from "./presentation/interfaces/skill-category.controller.interface.js";
import type { ISkillListingController } from "./presentation/interfaces/skill-listing.controller.interface.js";
import { errorHandler } from "./presentation/middlewares/error.middleware.js";
import { createMyLearningsRoutes } from "./presentation/routes/my-learnings.routes.js";
import { createMyTeachingsRoutes } from "./presentation/routes/my-teachings.routes.js";
import {
  createListingProposalRoutes,
  createSessionActionRoutes
} from "./presentation/routes/session-booking.routes.js";
import {
  createAdminSkillCategoryRoutes,
  createSkillCategoryRoutes
} from "./presentation/routes/skill-category.routes.js";
import { createSkillListingRoutes } from "./presentation/routes/skill-listing.routes.js";

export const createSessionApp = (
  listingController: ISkillListingController = skillListingController,
  categoryController: ISkillCategoryController = skillCategoryController,
  learningsController: IMyLearningsController = myLearningsController,
  teachingsController: IMyTeachingsController = myTeachingsController,
  bookingController: ISessionBookingController = sessionBookingController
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
  app.use("/api/v1/sessions/listings", createListingProposalRoutes(bookingController));
  app.use("/api/v1/sessions/categories", createSkillCategoryRoutes(categoryController));
  app.use("/api/v1/sessions/my-learnings", createMyLearningsRoutes(learningsController));
  app.use("/api/v1/sessions/my-teachings", createMyTeachingsRoutes(teachingsController));
  app.use("/api/v1/sessions", createSessionActionRoutes(bookingController));
  app.use("/api/v1/admin/sessions/categories", createAdminSkillCategoryRoutes(categoryController));

  app.use(errorHandler);

  return app;
};

const app = createSessionApp();

export default app;
