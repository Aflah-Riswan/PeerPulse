import { Router } from "express";
import type { ISessionBookingController } from "../interfaces/session-booking.controller.interface.js";
import { authenticateGatewayUser } from "../middlewares/gateway-auth.middleware.js";
import { validateBody, validateParams } from "../middlewares/validate.middleware.js";
import {
  acceptSessionSchema,
  bookSessionSchema,
  cancelSessionSchema,
  offerTeachSchema,
  proposalListingIdParamSchema,
  reactivateSessionSchema,
  rejectSessionSchema,
  sessionIdParamSchema
} from "../validators/session-booking.validator.js";

export const createListingProposalRoutes = (controller: ISessionBookingController): Router => {
  const router = Router();

  router.post(
    "/:id/book",
    authenticateGatewayUser,
    validateParams(proposalListingIdParamSchema),
    validateBody(bookSessionSchema),
    controller.bookSession
  );

  router.post(
    "/:id/offer-teach",
    authenticateGatewayUser,
    validateParams(proposalListingIdParamSchema),
    validateBody(offerTeachSchema),
    controller.offerToTeach
  );

  return router;
};

export const createSessionActionRoutes = (controller: ISessionBookingController): Router => {
  const router = Router();

  router.patch(
    "/:id/accept",
    authenticateGatewayUser,
    validateParams(sessionIdParamSchema),
    validateBody(acceptSessionSchema),
    controller.acceptSession
  );

  router.patch(
    "/:id/reject",
    authenticateGatewayUser,
    validateParams(sessionIdParamSchema),
    validateBody(rejectSessionSchema),
    controller.rejectSession
  );

  router.patch(
    "/:id/cancel",
    authenticateGatewayUser,
    validateParams(sessionIdParamSchema),
    validateBody(cancelSessionSchema),
    controller.cancelSession
  );

  router.post(
    "/:id/reactivate",
    authenticateGatewayUser,
    validateParams(sessionIdParamSchema),
    validateBody(reactivateSessionSchema),
    controller.reactivateSession
  );

  return router;
};
