import { z } from "zod";
import {
  getMyRequestsQuerySchema,
  getMySessionsQuerySchema,
  updateMyRequestSchema
} from "./my-learnings.validator.js";

export const myOfferIdParamSchema = z.object({
  id: z.string().uuid("Invalid offer ID format")
});

export const getTeachingSessionsQuerySchema = getMySessionsQuerySchema;
export const getMyOffersQuerySchema = getMyRequestsQuerySchema;
export const updateMyOfferSchema = updateMyRequestSchema;

export const getAppreciationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10)
});
