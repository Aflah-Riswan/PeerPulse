import { Types } from "mongoose";
import {
  ModerationHistoryDocument,
  ModerationHistoryModel
} from "../../models/moderationHistory.models.js";
import { IModerationHistory } from "../../types/moderation.types.js";
import { IModerationHistoryRepository } from "../interface/moderation-history.repository.interface.js";
import { BaseRepository } from "./base.repository.js";

export class ModerationHistoryRepository
  extends BaseRepository<
    ModerationHistoryDocument,
    Pick<IModerationHistory, "userId" | "action" | "reason">
  >
  implements IModerationHistoryRepository
{
  constructor() {
    super(ModerationHistoryModel);
  }

  async findByUserId(userId: string): Promise<ModerationHistoryDocument[]> {
    if (!Types.ObjectId.isValid(userId)) {
      return [];
    }
    return this.findMany({ userId: new Types.ObjectId(userId) }, { sort: { createdAt: -1 } });
  }

  async deleteByUserId(userId: string): Promise<number> {
    if (!Types.ObjectId.isValid(userId)) {
      return 0;
    }
    return this.deleteMany({ userId: new Types.ObjectId(userId) });
  }
}
