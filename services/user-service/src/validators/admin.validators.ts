import z from "zod";
import { ModerationAction, UserModerationStatus } from "../types/moderation.types.js";
import { UserRole } from "../types/user.types.js";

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

export const updateModerationSchema = z
  .object({
    adminNote: z
      .union([z.null(), z.string().trim().max(500, "Admin note cannot exceed 500 characters")])
      .optional()
  })
  .refine((mod) => Object.values(mod).some((val) => val !== undefined), {
    message: "At least one moderation field must be provided"
  });

export const updateAdminUserSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full Name must be at least 2 characters")
      .max(100, "Full Name must be at most 100 characters")
      .optional(),
    roles: z.enum(UserRole).optional(),
    isVerifiedMentor: z.boolean().optional(),
    isProUnlocked: z.boolean().optional(),
    moderation: updateModerationSchema.optional()
  })
  .refine((data) => Object.values(data).some((val) => val !== undefined), {
    message: "At least one field must be provided to update"
  });

export const applyModerationSchema = z
  .object({
    action: z.enum(ModerationAction),
    reason: z
      .string()
      .trim()
      .min(3, "Reason must be at least 3 characters")
      .max(500, "Reason cannot exceed 500 characters"),
    suspendedUntil: z.coerce.date().optional()
  })
  .superRefine((data, ctx) => {
    if (data.action === ModerationAction.SUSPENDED) {
      if (!data.suspendedUntil) {
        ctx.addIssue({
          code: "custom",
          path: ["suspendedUntil"],
          message: "Suspension end date is required when suspending a user"
        });
      } else if (data.suspendedUntil <= new Date()) {
        ctx.addIssue({
          code: "custom",
          path: ["suspendedUntil"],
          message: "Suspension end date must be in the future"
        });
      }
    }
  });

export type ApplyModerationDto = z.infer<typeof applyModerationSchema>;

export const credentialIdParamSchema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID format"),
  credentialId: z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid credential ID format")
});

export const reviewCredentialSchema = z
  .object({
    action: z.enum(["approve", "reject"]),
    rejectionReason: z
      .string()
      .trim()
      .max(500, "Rejection reason cannot exceed 500 characters")
      .optional()
  })
  .superRefine((data, ctx) => {
    if (data.action === "reject") {
      if (!data.rejectionReason || data.rejectionReason.length < 3) {
        ctx.addIssue({
          code: "custom",
          path: ["rejectionReason"],
          message: "Please provide a rejection reason (at least 3 characters)"
        });
      }
    }
  });

export type ReviewCredentialDto = z.infer<typeof reviewCredentialSchema>;
export type UpdateAdminUserDto = z.infer<typeof updateAdminUserSchema>;
export type UserIdParamDto = z.infer<typeof userIdParamSchema>;
