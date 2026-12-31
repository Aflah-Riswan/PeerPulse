import { z } from "zod";

export const categoryIdParamSchema = z.object({
  id: z.string().uuid("Invalid category ID format")
});

export const createSkillCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters")
    .max(60, "Category name must be at most 60 characters"),
  description: z
    .string()
    .trim()
    .max(300, "Description must be at most 300 characters")
    .optional()
    .default("")
});

export const updateSkillCategorySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Category name must be at least 2 characters")
      .max(60, "Category name must be at most 60 characters")
      .optional(),
    description: z
      .string()
      .trim()
      .max(300, "Description must be at most 300 characters")
      .optional(),
    status: z.enum(["active", "inactive"]).optional()
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "Provide at least one field to update"
  });
