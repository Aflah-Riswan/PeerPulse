import { Router } from "express";
import type { IMyTeachingsController } from "../interfaces/my-teachings.controller.interface.js";
import { authenticateGatewayUser } from "../middlewares/gateway-auth.middleware.js";
import { validateBody, validateParams, validateQuery } from "../middlewares/validate.middleware.js";
import {
  getAppreciationsQuerySchema,
  getMyOffersQuerySchema,
  getTeachingSessionsQuerySchema,
  myOfferIdParamSchema,
  updateMyOfferSchema
} from "../validators/my-teachings.validator.js";

export const createMyTeachingsRoutes = (controller: IMyTeachingsController): Router => {
  const router = Router();

  router.get("/summary", authenticateGatewayUser, controller.getSummary);
  router.get(
    "/upcoming",
    authenticateGatewayUser,
    validateQuery(getTeachingSessionsQuerySchema),
    controller.getUpcomingClasses
  );
  router.get(
    "/student-requests",
    authenticateGatewayUser,
    validateQuery(getTeachingSessionsQuerySchema),
    controller.getStudentRequests
  );
  router.get(
    "/sent-offers",
    authenticateGatewayUser,
    validateQuery(getTeachingSessionsQuerySchema),
    controller.getSentOffers
  );
  router.get(
    "/past",
    authenticateGatewayUser,
    validateQuery(getTeachingSessionsQuerySchema),
    controller.getPastSessions
  );
  router.get(
    "/offers",
    authenticateGatewayUser,
    validateQuery(getMyOffersQuerySchema),
    controller.getMyOffers
  );
  router.patch(
    "/offers/:id",
    authenticateGatewayUser,
    validateParams(myOfferIdParamSchema),
    validateBody(updateMyOfferSchema),
    controller.updateOffer
  );
  router.delete(
    "/offers/:id",
    authenticateGatewayUser,
    validateParams(myOfferIdParamSchema),
    controller.deleteOffer
  );
  router.get(
    "/appreciations",
    authenticateGatewayUser,
    validateQuery(getAppreciationsQuerySchema),
    controller.getAppreciations
  );

  return router;
};
