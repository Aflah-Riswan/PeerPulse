import { Router } from "express";
import type { ISessionBookingController } from "../interfaces/session-booking.controller.interface.js";
import { authenticateGatewayUser } from "../middlewares/gateway-auth.middleware.js";
import { validateBody, validateParams } from "../middlewares/validate.middleware.js";
import {
  acceptSessionSchema,
  assignAiInterviewSchema,
  bookSessionSchema,
  cancelSessionSchema,
  completeSessionSchema,
  offerTeachSchema,
  proposalListingIdParamSchema,
  reactivateSessionSchema,
  rejectSessionSchema,
  reportSessionAbuseSchema,
  sessionIdParamSchema,
  submitSessionReviewSchema,
  updateSessionNotesSchema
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

  router.get(
    "/:id/room",
    authenticateGatewayUser,
    validateParams(sessionIdParamSchema),
    controller.getLiveRoomDetails
  );

  router.post(
    "/:id/join",
    authenticateGatewayUser,
    validateParams(sessionIdParamSchema),
    controller.joinLiveRoom
  );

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

  router.patch(
    "/:id/complete",
    authenticateGatewayUser,
    validateParams(sessionIdParamSchema),
    validateBody(completeSessionSchema),
    controller.completeSession
  );

  router.patch(
    "/:id/notes",
    authenticateGatewayUser,
    validateParams(sessionIdParamSchema),
    validateBody(updateSessionNotesSchema),
    controller.updateSessionNotes
  );

  router.post(
    "/:id/review",
    authenticateGatewayUser,
    validateParams(sessionIdParamSchema),
    validateBody(submitSessionReviewSchema),
    controller.submitReview
  );

  router.post(
    "/:id/report",
    authenticateGatewayUser,
    validateParams(sessionIdParamSchema),
    validateBody(reportSessionAbuseSchema),
    controller.reportSessionAbuse
  );

  router.post(
    "/:id/assign-ai-interview",
    authenticateGatewayUser,
    validateParams(sessionIdParamSchema),
    validateBody(assignAiInterviewSchema),
    controller.assignAiInterview
  );

  return router;
};
