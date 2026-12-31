import type { UserProfileSummary } from "../../types/user-directory.types.js";

export interface IUserDirectoryGateway {
  getUserById(userId: string): Promise<UserProfileSummary>;
  getUsersBatch(userIds: string[]): Promise<UserProfileSummary[]>;
}
