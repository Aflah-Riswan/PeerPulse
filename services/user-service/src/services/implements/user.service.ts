import { toUserResponseDto, UserResponseDto } from "../../dtos/auth.dtos.js";
import { AppError } from "../../errors/app-errors.js";
import { IUserRepository } from "../../repositories/interface/user.repository.interface.js";
import { IUserService } from "../interfaces/user.service.interface.js";

export class UserService implements IUserService {
    constructor(
        private readonly userRepository : IUserRepository
    ){}  
    async getHomeData (userId: string): Promise<UserResponseDto> {
        const user = await this.userRepository.findById(userId)
        if(!user){
            throw new AppError("User is not found",404)
        }
        return toUserResponseDto(user)
    }
}