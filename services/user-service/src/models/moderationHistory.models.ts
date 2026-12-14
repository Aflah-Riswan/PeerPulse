import mongoose, { Document, Schema } from "mongoose";
import { IModerationHistory, ModerationAction } from "../types/moderation.types.js";

export interface ModerationHistoryDocument extends IModerationHistory , Document {}

const moderationHistorySchema = new Schema<ModerationHistoryDocument> (
     {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    action: {
      type: String,
      enum: Object.values(ModerationAction),
      required: true
    },
    reason: {
      type: String,
      required: true,
      trim: true
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false }
  }
)
moderationHistorySchema.index({ userId: 1, createdAt: -1 });

export const ModerationHistoryModel = mongoose.model<ModerationHistoryDocument>(
  "ModerationHistory",
  moderationHistorySchema)