import { ModerationHistoryDocument } from "../../models/moderationHistory.models.js";
import { IUserDocument } from "../../models/user.models.js";
import {
  AdminDashboardRawData,
  AdminUpdateUserInput,
  AdminUserQueryParams,
  ModerationUserUpdate,
  PaginatedAdminUsers
} from "../../types/admin.user.types.js";
import { ModerationAction } from "../../types/moderation.types.js";

export interface IAdminRepository {
  getAllUsers(params: AdminUserQueryParams): Promise<PaginatedAdminUsers>;
  getUserById(userId: string): Promise<IUserDocument | null>;
  getModerationHistoryByUserId(userId:string) : Promise<ModerationHistoryDocument[]>
  updateUser(userId: string, data: AdminUpdateUserInput): Promise<IUserDocument | null>;
  getDashboardStats(sevenDaysAgo: Date, thirtyDaysAgoStart: Date): Promise<AdminDashboardRawData>;
  applyModerationAction(
    userId : string , 
    moderationUpdate:ModerationUserUpdate , 
    historyEntry : {action : ModerationAction , reason :string}) : Promise<IUserDocument | null>
  deleteUser(userId: string): Promise<IUserDocument | null>;
}
