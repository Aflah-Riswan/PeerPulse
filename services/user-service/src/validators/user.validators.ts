import z from "zod";
import { ThemePreferences } from "../types/user.types.js";

export const isValidAvatarUrl = (value: string): boolean => {
  if (value === "") return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch (_error) {
    return false;
  }
};
const skillSchema = z
  .string()
  .trim()
  .min(1, "Skill cannot be empty")
  .max(30, "Skill cannot be exceed more than 30 words");

const normalizeSkill = (skills: string[]): string[] => {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const key of skills) {
    if (!seen.has(key.toLowerCase())) {
      seen.add(key);
      result.push(key);
    }
  }
  return result;
};

export const updatePreferencesSchema = z
  .object({
    theme: z.enum(ThemePreferences).optional()
  })
  .refine((prefs) => Object.values(prefs).some((val) => val !== undefined), {
    message: "At least one preference field must be provided"
  });

export const updateProfileSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full Name must be at least 2 characters")
      .max(100, "full Name must be atmost  100 characters")
      .optional(),
    avatarUrl: z.string().trim().max(500, "Avatar Url cannot exceed 500 charcters")
    .refine(isValidAvatarUrl,{message : "Invalid file url "})
    .optional(),
    tagline: z.string().trim().max(120, "Tagline cannot exceed 120 characters").optional(),
    bio: z.string().trim().max(1000, "Bio canot exceed 1000 characters").optional(),
    highlightedSkills: z
      .array(skillSchema)
      .max(15, "You can highlight at most 15 skills")
      .transform(normalizeSkill)
      .optional(),
    preferredLanguage: z
      .string()
      .trim()
      .max(16, "language code cannot exceed 16 charcters")
      .regex(/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/, "Invalid language code")
      .optional(),
    preferences: updatePreferencesSchema.optional()
  })
  .refine((data) => Object.values(data).some((val) => val !== undefined), {
    message: "At least one field must be provided to update"
  });

export type UpdateProfileDto = z.infer<typeof updateProfileSchema>;
