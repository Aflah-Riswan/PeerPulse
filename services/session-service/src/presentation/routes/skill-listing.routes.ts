import { Router } from "express";
import type { ISkillListingController } from "../interfaces/skill-listing.controller.interface.js";
import { authenticateGatewayUser } from "../middlewares/gateway-auth.middleware.js";
import { validateBody, validateParams, validateQuery } from "../middlewares/validate.middleware.js";
import {
  createLearningRequestSchema,
  createTeachingRequestSchema,
  getSkillListingsQuerySchema,
  listingIdParamSchema
} from "../validators/skill-listing.validator.js";

export const createSkillListingRoutes = (controller: ISkillListingController): Router => {
  const router = Router();

  router.get(
    "/",
    authenticateGatewayUser,
    validateQuery(getSkillListingsQuerySchema),
    controller.getSkillListings
  );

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

  router.get(
    "/:id",
    authenticateGatewayUser,
    validateParams(listingIdParamSchema),
    controller.getSkillListingById
  );

  return router;
};
