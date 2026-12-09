import {
  PaginatedAdminUsersResponseDto,
  toPaginatedAdminUserDto
} from "../../dtos/admin-user.dtos.js";
import { IAdminRepository } from "../../repositories/interface/admin.repository.interface.js";
import { AdminUserQueryParams } from "../../types/admin.user.types.js";
import { IAdminService } from "../interfaces/admin-user.service.interface.js";

export class AdminUserService implements IAdminService {
  constructor(private readonly adminRepository: IAdminRepository) {}
  async getAllUsers(params: AdminUserQueryParams): Promise<PaginatedAdminUsersResponseDto> {
    const result = await this.adminRepository.getAllUsers(params);
    return toPaginatedAdminUserDto(result);
  }
}
