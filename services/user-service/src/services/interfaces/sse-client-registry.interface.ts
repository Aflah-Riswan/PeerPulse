import type { Response } from "express";
import type { ForceLogoutEventPayload } from "../../types/session-revocation.types.js";

export interface ISseClientRegistry {
  add(userId: string, res: Response): void;
  remove(userId: string, res: Response): void;
  emitForceLogout(payload: ForceLogoutEventPayload): void;
}
