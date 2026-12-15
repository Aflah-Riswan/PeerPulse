import type { ThemePreferences } from "../types/user-profile.types";

export const PROFILE_LIMITS = {
  FULL_NAME_MIN: 2,
  FULL_NAME_MAX: 100,
  AVATAR_URL_MAX: 500,
  TAGLINE_MAX: 120,
  BIO_MAX: 1000,
  MAX_SKILLS: 15,
  SKILL_MAX_LENGTH: 30,
} as const;

export const LANGUAGE_OPTIONS = [
  { value: "en", label: "English" },
  { value: "hi", label: "Hindi" },
  { value: "ml", label: "Malayalam" },
  { value: "ta", label: "Tamil" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "ar", label: "Arabic" },
  { value: "ja", label: "Japanese" },
  { value: "zh", label: "Chinese" },
] as const;

export const THEME_OPTIONS: ReadonlyArray<{
  value: ThemePreferences;
  label: string;
  description: string;
}> = [
  { value: "light", label: "Light", description: "Always use light mode" },
  { value: "dark", label: "Dark", description: "Always use dark mode" },
  { value: "system", label: "System", description: "Match device theme" },
];

export const SUGGESTED_SKILLS = [
  "React",
  "TypeScript",
  "Node.js",
  "System Design",
  "Distributed Systems",
  "MongoDB",
  "Docker",
  "Data Structures",
] as const;
