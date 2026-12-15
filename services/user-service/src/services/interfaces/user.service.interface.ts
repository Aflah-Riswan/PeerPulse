import { UserHomeDto, UserProfileDto } from "../../dtos/user-profile.dtos.js";
import { UpdateUserProfileInput } from "../../types/user-profile.types.js";

export interface IUserService {
  getHomeData(userId: string): Promise<UserHomeDto>;
  getUserProfile(userId: string): Promise<UserProfileDto>;
  updateUserProfile(userId: string, input: UpdateUserProfileInput): Promise<UserProfileDto>;
}
