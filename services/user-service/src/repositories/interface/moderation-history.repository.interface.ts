import { ModerationHistoryDocument } from "../../models/moderationHistory.models.js";
import { IModerationHistory } from "../../types/moderation.types.js";
import { IBaseRepository } from "./base.repository.interface.js";

export interface IModerationHistoryRepository extends IBaseRepository<
  ModerationHistoryDocument,
  Pick<IModerationHistory, "userId" | "action" | "reason">
> {
  findByUserId(userId: string): Promise<ModerationHistoryDocument[]>;
  deleteByUserId(userId: string): Promise<number>;
}
