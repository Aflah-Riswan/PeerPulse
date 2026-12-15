import { z } from "zod";
import { PROFILE_LIMITS } from "../constants/profile.constants";

const isValidAvatarUrl = (value: string): boolean => {
  if (value === "") return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(
      PROFILE_LIMITS.FULL_NAME_MIN,
      `Full name must be at least ${PROFILE_LIMITS.FULL_NAME_MIN} characters`,
    )
    .max(
      PROFILE_LIMITS.FULL_NAME_MAX,
      `Full name cannot exceed ${PROFILE_LIMITS.FULL_NAME_MAX} characters`,
    ),
  avatarUrl: z
    .string()
    .trim()
    .max(
      PROFILE_LIMITS.AVATAR_URL_MAX,
      `Avatar URL cannot exceed ${PROFILE_LIMITS.AVATAR_URL_MAX} characters`,
    )
    .refine(isValidAvatarUrl, {
      message: "Enter a valid http or https URL, or leave it blank",
    }),
  tagline: z
    .string()
    .trim()
    .max(
      PROFILE_LIMITS.TAGLINE_MAX,
      `Tagline cannot exceed ${PROFILE_LIMITS.TAGLINE_MAX} characters`,
    ),
  bio: z
    .string()
    .trim()
    .max(
      PROFILE_LIMITS.BIO_MAX,
      `Bio cannot exceed ${PROFILE_LIMITS.BIO_MAX} characters`,
    ),
  highlightedSkills: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Skill cannot be empty")
        .max(
          PROFILE_LIMITS.SKILL_MAX_LENGTH,
          `Each skill must be at most ${PROFILE_LIMITS.SKILL_MAX_LENGTH} characters`,
        ),
    )
    .max(
      PROFILE_LIMITS.MAX_SKILLS,
      `You can highlight at most ${PROFILE_LIMITS.MAX_SKILLS} skills`,
    ),
  preferredLanguage: z
    .string()
    .trim()
    .max(16, "Language code cannot exceed 16 characters")
    .regex(/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/, "Select a valid language"),
  preferences: z.object({
    theme: z.enum(["light", "dark", "system"]),
  }),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "Password must contain at least 8 characters")
      .regex(/[A-Z]/, "Password must contain an uppercase letter")
      .regex(/[a-z]/, "Password must contain a lowercase letter")
      .regex(/[0-9]/, "Password must contain a number"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "New password must be different from your current password",
    path: ["newPassword"],
  });

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;

export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;
