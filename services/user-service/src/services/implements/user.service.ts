
import { toUserHomeDto, UserHomeDto } from "../../dtos/user-profile.dtos.js";
import { AppError } from "../../errors/app-errors.js";
import { IUserRepository } from "../../repositories/interface/user.repository.interface.js";

import { IUserService } from "../interfaces/user.service.interface.js";

export class UserService implements IUserService {
  constructor(private readonly userRepository: IUserRepository) {}
  async getHomeData(userId: string): Promise<UserHomeDto> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError("User is not found", 404);
    }
    return toUserHomeDto(user,0);
  }
}
