import type { SessionInitiator } from "../types/session-domain.types.js";

export interface ReviewEntity {
  id: string;
  sessionId: string;
  mentorId: string;
  studentId: string;
  reviewerRole: SessionInitiator;
  topic: string;
  rating: number;
  compliments: string[];
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}
