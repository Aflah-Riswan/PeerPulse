import type { RevocationPayload, StoredRevocation } from "../../types/session-revocation.types.js";

export interface ISessionRevocationService {
  revokeUser(payload: RevocationPayload): Promise<void>;
  getRevocation(userId: string): Promise<StoredRevocation | null>;
  clearRevocation(userId: string): Promise<void>;
}
