import {
  AdminUserDetailsResponseDto,
  PaginatedAdminUsersResponseDto,
  toAdminUserDetailResponseDto,
  toPaginatedAdminUserDto
} from "../../dtos/admin-user.dtos.js";
import { AppError } from "../../errors/app-errors.js";
import { IAdminRepository } from "../../repositories/interface/admin.repository.interface.js";
import { AdminUserQueryParams } from "../../types/admin.user.types.js";
import { IAdminService } from "../interfaces/admin-user.service.interface.js";

export class AdminUserService implements IAdminService {
  constructor(private readonly adminRepository: IAdminRepository) {}
  async getAllUsers(params: AdminUserQueryParams): Promise<PaginatedAdminUsersResponseDto> {
    const result = await this.adminRepository.getAllUsers(params);
    return toPaginatedAdminUserDto(result);
  }
  async getUserById(userId: string): Promise<AdminUserDetailsResponseDto> {
    const user = await this.adminRepository.getUserById(userId);
    if (!user) {
      throw new AppError("User is not found", 404, true);
    }
    return toAdminUserDetailResponseDto(user);
  }
}
