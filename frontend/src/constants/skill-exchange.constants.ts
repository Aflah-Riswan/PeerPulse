import type { ListingSortOption, PricingType, SkillLevel } from "../types/skill-listing.types";

export const SKILL_EXCHANGE_CREATED_EVENT = "peerpulse:skill-listing-created";
export const SKILL_CATEGORIES_UPDATED_EVENT = "peerpulse:skill-categories-updated";

export const SKILL_EXCHANGE_CATEGORIES = [
  "React",
  "System Design",
  "Node.js",
  "TypeScript",
  "Python & AI",
  "DevOps",
  "UPSC",
  "Backend Engineering",
  "Databases",
  "Frontend",
] as const;

export const SKILL_LEVEL_OPTIONS: ReadonlyArray<{ value: SkillLevel; label: string }> = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

export const PRICING_FILTER_OPTIONS: ReadonlyArray<{
  value: "all" | PricingType;
  label: string;
}> = [
  { value: "all", label: "All Pricing" },
  { value: "free", label: "Free Only" },
  { value: "paid", label: "Paid Only" },
];

export const LISTING_SORT_OPTIONS: ReadonlyArray<{
  value: ListingSortOption;
  label: string;
}> = [
  { value: "recent", label: "Most Recent" },
  { value: "oldest", label: "Oldest First" },
  { value: "highest_price", label: "Highest Fee / Bounty" },
  { value: "lowest_price", label: "Lowest Fee / Bounty" },
];

export const URGENCY_OPTIONS = [
  "Urgent (Within 24 hours)",
  "This Week",
  "Flexible",
] as const;

export const TIME_OF_DAY_OPTIONS = [
  "Morning",
  "Afternoon",
  "Evening",
  "Night",
  "Flexible",
] as const;

export const DURATION_OPTIONS = [
  { value: 30, label: "30 Minutes" },
  { value: 45, label: "45 Minutes" },
  { value: 60, label: "60 Minutes (1 Hour)" },
  { value: 90, label: "90 Minutes (1.5 Hours)" },
  { value: 120, label: "120 Minutes (2 Hours)" },
] as const;

export const EXCHANGE_LANGUAGE_OPTIONS = [
  "English",
  "Malayalam",
  "Hindi",
  "Tamil",
  "Telugu",
  "Spanish",
  "French",
  "German",
] as const;

export const INR_PRESETS = [100, 250, 500, 750, 1000] as const;
