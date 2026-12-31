export type SkillListingType = "learn" | "teach";
export type SkillLevel = "beginner" | "intermediate" | "advanced";
export type PricingType = "free" | "paid";
export type SkillListingStatus = "open" | "matched" | "completed" | "closed" | "taken_down";
export type CategoryStatus = "active" | "inactive";
export type EscrowStatus = "none" | "held" | "released" | "refunded" | "disputed";
export type SessionStatus =
  "pending" | "scheduled" | "live" | "completed" | "rejected" | "cancelled" | "disputed";
export type SessionInitiator = "student" | "mentor";

export interface AssignedAiTopic {
  topic: string;
  mentorNote?: string;
}
