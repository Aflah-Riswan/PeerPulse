export type SkillListingType = "learn" | "teach";
export type SkillLevel = "beginner" | "intermediate" | "advanced";
export type PricingType = "free" | "paid";
export type SkillListingStatus = "open" | "matched" | "completed" | "closed" | "taken_down";
export type CategoryStatus = "active" | "inactive";
export type EscrowStatus = "none" | "held" | "released" | "refunded" | "disputed";
export type SessionStatus =
  "pending" | "scheduled" | "live" | "completed" | "rejected" | "cancelled" | "disputed";
export type SessionInitiator = "student" | "mentor";
export type DisputeStatus = "open" | "review" | "resolved";
export type DisputeResolution = "release_to_mentor" | "refund_to_student" | "dismissed";
export type AiInterviewDifficulty =
  "Beginner" | "Intermediate" | "Job Interview Level" | "Staff Architect";

export interface AssignedAiTopic {
  topic: string;
  difficulty?: AiInterviewDifficulty;
  durationMinutes?: number;
  mentorNote?: string;
  assignedAt?: string;
}
