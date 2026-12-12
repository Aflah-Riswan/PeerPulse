import { UserHomeDto } from "../../dtos/user-profile.dtos.js";




export interface IUserService {
  getHomeData(userId: string): Promise<UserHomeDto>;
}
