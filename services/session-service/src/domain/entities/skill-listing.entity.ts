import type {
  PricingType,
  SkillLevel,
  SkillListingStatus,
  SkillListingType
} from "../types/session-domain.types.js";

export interface SkillListingEntity {
  id: string;
  userId: string;
  type: SkillListingType;
  topic: string;
  category: string;
  skillName: string;
  level: SkillLevel;
  description: string;
  pricingType: PricingType;
  priceInr: number;
  urgency: string;
  preferredDate: string;
  deadlineDate: string;
  timeOfDay: string;
  targetTime: string;
  durationMinutes: number;
  preferredLanguage: string;
  secondaryLanguage: string;
  status: SkillListingStatus;
  takenDownReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}
