import type { DisputeResolution, DisputeStatus } from "../types/session-domain.types.js";

export interface DisputeEntity {
  id: string;
  sessionId: string;
  complainedBy: string;
  accusedId: string;
  disputedAmountInr: number;
  reason: string;
  complaintDescription: string;
  status: DisputeStatus;
  resolution: DisputeResolution | null;
  adminRulingNotes: string | null;
  resolvedBy: string | null;
  createdAt: Date;
  resolvedAt: Date | null;
}
