export type SkillListingType = "learn" | "teach";
export type SkillLevel = "beginner" | "intermediate" | "advanced";
export type PricingType = "free" | "paid";
export type SkillListingStatus = "open" | "matched" | "completed" | "closed" | "taken_down";
export type EscrowStatus = "none" | "held" | "released" | "refunded" | "disputed";
export type SessionStatus =
  "pending" | "scheduled" | "live" | "completed" | "rejected" | "cancelled" | "disputed";
export type DisputeStatus = "open" | "review" | "resolved";
export type DisputeResolution = "release_to_mentor" | "refund_to_student" | "dismissed";

export interface AssignedAiTopic {
  topic: string;
  mentorNote?: string;
}
