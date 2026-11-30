import { UserResponseDto } from "../../dtos/auth.dtos.js";

export interface IUserService {
    getHomeData(userId : string) : Promise<UserResponseDto>
}