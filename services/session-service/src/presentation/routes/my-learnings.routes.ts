import { Router } from "express";
import type { IMyLearningsController } from "../interfaces/my-learnings.controller.interface.js";
import { authenticateGatewayUser } from "../middlewares/gateway-auth.middleware.js";
import { validateBody, validateParams, validateQuery } from "../middlewares/validate.middleware.js";
import {
  getMyRequestsQuerySchema,
  getMySessionsQuerySchema,
  myRequestIdParamSchema,
  updateMyRequestSchema
} from "../validators/my-learnings.validator.js";

export const createMyLearningsRoutes = (controller: IMyLearningsController): Router => {
  const router = Router();

  router.get("/summary", authenticateGatewayUser, controller.getSummary);
  router.get(
    "/upcoming",
    authenticateGatewayUser,
    validateQuery(getMySessionsQuerySchema),
    controller.getUpcomingClasses
  );
  router.get(
    "/mentor-offers",
    authenticateGatewayUser,
    validateQuery(getMySessionsQuerySchema),
    controller.getMentorOffers
  );
  router.get(
    "/past",
    authenticateGatewayUser,
    validateQuery(getMySessionsQuerySchema),
    controller.getPastSessions
  );
  router.get(
    "/requests",
    authenticateGatewayUser,
    validateQuery(getMyRequestsQuerySchema),
    controller.getActiveRequests
  );
  router.patch(
    "/requests/:id",
    authenticateGatewayUser,
    validateParams(myRequestIdParamSchema),
    validateBody(updateMyRequestSchema),
    controller.updateRequest
  );
  router.delete(
    "/requests/:id",
    authenticateGatewayUser,
    validateParams(myRequestIdParamSchema),
    controller.deleteRequest
  );
  router.get("/favorite-mentors", authenticateGatewayUser, controller.getFavoriteMentors);

  return router;
};
