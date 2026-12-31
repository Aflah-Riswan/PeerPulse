import { z } from "zod";

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const optionalDateSchema = z
  .string()
  .trim()
  .max(30, "Date text is too long")
  .refine((value) => !value || ISO_DATE_REGEX.test(value), {
    message: "Use YYYY-MM-DD date format",
  });

export const createSkillListingFormSchema = z
  .object({
    listingType: z.enum(["learn", "teach"]),
    topic: z
      .string()
      .trim()
      .min(3, "Topic must be at least 3 characters")
      .max(150, "Topic must be at most 150 characters"),
    category: z
      .string()
      .trim()
      .min(2, "Select a category")
      .max(80, "Category must be at most 80 characters"),
    skillName: z.string().trim().max(100, "Skill name must be at most 100 characters"),
    level: z.enum(["beginner", "intermediate", "advanced"]),
    description: z
      .string()
      .trim()
      .min(10, "Description must be at least 10 characters")
      .max(2000, "Description must be at most 2000 characters"),
    pricingType: z.enum(["free", "paid"]),
    priceInr: z
      .number({ message: "Enter a valid amount" })
      .min(0, "Price cannot be negative")
      .max(100000, "Price cannot exceed 100000 INR"),
    urgency: z.string().trim().max(50, "Urgency must be at most 50 characters"),
    preferredDate: optionalDateSchema,
    deadlineDate: optionalDateSchema,
    timeOfDay: z.string().trim().max(50, "Time of day must be at most 50 characters"),
    targetTime: z.string().trim().max(30, "Target time must be at most 30 characters"),
    durationMinutes: z
      .number({ message: "Select a valid duration" })
      .int("Duration must be a whole number of minutes")
      .min(15, "Duration must be at least 15 minutes")
      .max(240, "Duration cannot exceed 240 minutes"),
    preferredLanguage: z
      .string()
      .trim()
      .min(2, "Preferred language is required")
      .max(50, "Preferred language must be at most 50 characters"),
    secondaryLanguage: z.string().trim().max(50, "Secondary language must be at most 50 characters"),
  })
  .superRefine((data, ctx) => {
    if (data.pricingType === "paid" && data.priceInr < 1) {
      ctx.addIssue({
        code: "custom",
        path: ["priceInr"],
        message: "Paid listings require a fee of at least 1 INR",
      });
    }

    if (data.preferredDate && data.deadlineDate && data.deadlineDate < data.preferredDate) {
      ctx.addIssue({
        code: "custom",
        path: ["deadlineDate"],
        message: "Deadline date cannot be earlier than preferred date",
      });
    }
  });

export type CreateSkillListingFormData = z.infer<typeof createSkillListingFormSchema>;
