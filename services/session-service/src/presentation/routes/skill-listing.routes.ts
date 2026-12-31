import { Router } from "express";
import type { ISkillListingController } from "../interfaces/skill-listing.controller.interface.js";
import { authenticateGatewayUser } from "../middlewares/gateway-auth.middleware.js";
import { validateBody } from "../middlewares/validate.middleware.js";
import {
  createLearningRequestSchema,
  createTeachingRequestSchema
} from "../validators/skill-listing.validator.js";

export const createSkillListingRoutes = (controller: ISkillListingController): Router => {
  const router = Router();

  router.post(
    "/learning-requests",
    authenticateGatewayUser,
    validateBody(createLearningRequestSchema),
    controller.createLearningRequest
  );

  router.post(
    "/teaching-requests",
    authenticateGatewayUser,
    validateBody(createTeachingRequestSchema),
    controller.createTeachingRequest
  );

  return router;
};
