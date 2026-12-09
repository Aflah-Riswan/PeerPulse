import { Request, Response, NextFunction } from "express";
import { IAdminUserController } from "../interfaces/admin-user.controller.interface.js";
import { IAdminService } from "../../services/interfaces/admin-user.service.interface.js";
import { getAllUsersQuerySchema } from "../../validators/admin.validators.js";

export class AdminUserController implements IAdminUserController {
  constructor(private readonly adminUserService: IAdminService) {}
  getAllUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = getAllUsersQuerySchema.parse(req.query);
      const data = await this.adminUserService.getAllUsers(query);
      res.status(200).json({
        success: true,
        message: "Users fetched successfully",
        data
      });
    } catch (error) {
      next(error);
    }
  };
}
