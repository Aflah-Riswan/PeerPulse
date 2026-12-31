import { z } from "zod";

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const optionalDateString = z
  .string()
  .trim()
  .max(30, "Date text is too long")
  .refine((value) => !value || ISO_DATE_REGEX.test(value), {
    message: "Date must use YYYY-MM-DD format"
  });

export const myRequestIdParamSchema = z.object({
  id: z.string().uuid("Invalid request ID format")
});

export const getMySessionsQuerySchema = z.object({
  category: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((value) => (!value || value.toLowerCase() === "all" ? undefined : value)),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10)
});

export const getMyRequestsQuerySchema = z.object({
  status: z
    .enum(["all", "open", "closed", "matched", "completed"])
    .optional()
    .transform((value) => (!value || value === "all" ? undefined : value)),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10)
});

export const updateMyRequestSchema = z
  .object({
    topic: z.string().trim().min(3).max(150).optional(),
    category: z.string().trim().min(2).max(60).optional(),
    level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
    description: z.string().trim().min(10).max(2000).optional(),
    pricingType: z.enum(["free", "paid"]).optional(),
    priceInr: z.coerce.number().min(0).max(100000).optional(),
    urgency: z.string().trim().max(50).optional(),
    preferredDate: optionalDateString.optional(),
    deadlineDate: optionalDateString.optional(),
    timeOfDay: z.string().trim().max(50).optional(),
    targetTime: z.string().trim().max(30).optional(),
    durationMinutes: z.coerce.number().int().min(15).max(240).optional(),
    preferredLanguage: z.string().trim().min(2).max(50).optional(),
    secondaryLanguage: z.string().trim().max(50).optional(),
    status: z.enum(["open", "closed"]).optional()
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "Provide at least one field to update"
  })
  .superRefine((data, ctx) => {
    if (data.pricingType === "paid" && data.priceInr !== undefined && data.priceInr < 1) {
      ctx.addIssue({
        code: "custom",
        path: ["priceInr"],
        message: "Paid requests require a fee of at least 1 INR"
      });
    }
    if (data.preferredDate && data.deadlineDate && data.deadlineDate < data.preferredDate) {
      ctx.addIssue({
        code: "custom",
        path: ["deadlineDate"],
        message: "Deadline date cannot be earlier than preferred date"
      });
    }
  });
