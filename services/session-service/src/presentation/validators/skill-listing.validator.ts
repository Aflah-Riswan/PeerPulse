import { z } from "zod";

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const optionalDateString = z
  .string()
  .trim()
  .max(30, "Date text is too long")
  .optional()
  .default("")
  .refine((value) => !value || ISO_DATE_REGEX.test(value), {
    message: "Date must use YYYY-MM-DD format"
  });

const baseSkillListingSchema = z.object({
  topic: z
    .string()
    .trim()
    .min(3, "Topic must be at least 3 characters")
    .max(150, "Topic must be at most 150 characters"),
  category: z
    .string()
    .trim()
    .min(2, "Category must be at least 2 characters")
    .max(80, "Category must be at most 80 characters"),
  skillName: z
    .string()
    .trim()
    .max(100, "Skill name must be at most 100 characters")
    .optional()
    .default(""),
  level: z.enum(["beginner", "intermediate", "advanced"]),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description must be at most 2000 characters"),
  pricingType: z.enum(["free", "paid"]),
  priceInr: z.coerce
    .number()
    .min(0, "Price cannot be negative")
    .max(100000, "Price cannot exceed 100000 INR")
    .optional()
    .default(0),
  urgency: z
    .string()
    .trim()
    .max(50, "Urgency must be at most 50 characters")
    .optional()
    .default("Flexible"),
  preferredDate: optionalDateString,
  deadlineDate: optionalDateString,
  timeOfDay: z
    .string()
    .trim()
    .max(50, "Time of day must be at most 50 characters")
    .optional()
    .default("Flexible"),
  targetTime: z
    .string()
    .trim()
    .max(30, "Target time must be at most 30 characters")
    .optional()
    .default(""),
  durationMinutes: z.coerce
    .number()
    .int("Duration must be a whole number of minutes")
    .min(15, "Duration must be at least 15 minutes")
    .max(240, "Duration cannot exceed 240 minutes")
    .optional()
    .default(60),
  preferredLanguage: z
    .string()
    .trim()
    .min(2, "Preferred language must be at least 2 characters")
    .max(50, "Preferred language must be at most 50 characters")
    .optional()
    .default("English"),
  secondaryLanguage: z
    .string()
    .trim()
    .max(50, "Secondary language must be at most 50 characters")
    .optional()
    .default("None")
});

const validateSkillListingRules = (
  data: z.infer<typeof baseSkillListingSchema>,
  ctx: z.RefinementCtx
): void => {
  if (data.pricingType === "paid" && data.priceInr < 1) {
    ctx.addIssue({
      code: "custom",
      path: ["priceInr"],
      message: "Paid listings require a fee of at least 1 INR"
    });
  }

  if (data.preferredDate && data.deadlineDate && data.deadlineDate < data.preferredDate) {
    ctx.addIssue({
      code: "custom",
      path: ["deadlineDate"],
      message: "Deadline date cannot be earlier than preferred date"
    });
  }
};

export const createLearningRequestSchema =
  baseSkillListingSchema.superRefine(validateSkillListingRules);

export const createTeachingRequestSchema =
  baseSkillListingSchema.superRefine(validateSkillListingRules);

const optionalFilterOption = <T extends string>(allowedValues: readonly T[]) =>
  z
    .string()
    .trim()
    .optional()
    .refine(
      (value) =>
        value === undefined ||
        value === "" ||
        value === "all" ||
        allowedValues.includes(value as T),
      { message: `Must be one of: ${allowedValues.join(", ")}` }
    )
    .transform((value): T | undefined => (!value || value === "all" ? undefined : (value as T)));

export const listingIdParamSchema = z.object({
  id: z.string().uuid("Invalid listing ID format")
});

export const getSkillListingsQuerySchema = z.object({
  type: optionalFilterOption(["learn", "teach"] as const),
  category: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((value) => (!value || value.toLowerCase() === "all" ? undefined : value)),
  level: optionalFilterOption(["beginner", "intermediate", "advanced"] as const),
  pricingType: optionalFilterOption(["free", "paid"] as const),
  search: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((value) => value || undefined),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  sortBy: z.enum(["recent", "oldest", "highest_price", "lowest_price"]).default("recent")
});
