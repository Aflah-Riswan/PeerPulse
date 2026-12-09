import z from "zod";
import { UserModerationStatus, UserRole } from "../types/user.types.js";

const emptyToUndefined = (value: unknown): unknown =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

export const getAllUsersQuerySchema = z.object({
  page: z.coerce
    .number()
    .int("Page must be an integer")
    .min(1, "Page must be at least 1")
    .default(1),

  limit: z.coerce
    .number()
    .int("Limit must be an integer")
    .min(1, "Limit must be at least 1")
    .max(100, "Limit cannot exceed 100")
    .default(10),

  search: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(100, "Search query is too long").optional()
  ),

  role: z.preprocess(emptyToUndefined, z.enum(UserRole).optional()),

  status: z.preprocess(emptyToUndefined, z.enum(UserModerationStatus).optional()),

  isVerifiedMentor: z.preprocess(
    emptyToUndefined,
    z
      .enum(["true", "false"])
      .transform((val) => val === "true")
      .optional()
  ),

  sortBy: z.preprocess(
    emptyToUndefined,
    z
      .enum(["createdAt", "fullName", "reputationScore", "sessionsCompleted", "averageRating"])
      .default("createdAt")
  ),

  sortOrder: z.preprocess(emptyToUndefined, z.enum(["asc", "desc"]).default("desc"))
});

export type GetAllUsersQueryDto = z.infer<typeof getAllUsersQuerySchema>;

export const userIdParamSchema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID format")
});

export type UserIdParamDto = z.infer<typeof userIdParamSchema>;
