import { Request, Response, NextFunction } from "express";
import { IAdminUserController } from "../interfaces/admin-user.controller.interface.js";
import { IAdminService } from "../../services/interfaces/admin-user.service.interface.js";
import {
  applyModerationSchema,
  credentialIdParamSchema,
  getAllUsersQuerySchema,
  reviewCredentialSchema,
  updateAdminUserSchema,
  userIdParamSchema
} from "../../validators/admin.validators.js";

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
  getUserById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = userIdParamSchema.parse(req.params);
      const user = await this.adminUserService.getUserById(id);
      res.status(200).json({
        success: true,
        message: "user fecthed succesfully",
        data: { user }
      });
    } catch (error) {
      next(error);
    }
  };

  updateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = userIdParamSchema.parse(req.params);
      const body = updateAdminUserSchema.parse(req.body);
      const user = await this.adminUserService.updateUser(id, body, req.user?.userId);
      res.status(200).json({
        success: true,
        message: "User updated successfully",
        data: { user }
      });
    } catch (error) {
      next(error);
    }
  };
  applyModerationAction = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id } = userIdParamSchema.parse(req.params);
      const body = applyModerationSchema.parse(req.body);
      const user = await this.adminUserService.applyModerationAction(id, body, req.user?.userId);
      res.status(200).json({
        success: true,
        message: "Moderation action applied successfully",
        data: { user }
      });
    } catch (error) {
      next(error);
    }
  };
  getDashboard = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.adminUserService.getDashboard();
      res.status(200).json({
        success: true,
        message: "Dashboard fetched successfully",
        data
      });
    } catch (error) {
      next(error);
    }
  };
  reviewCredential = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id, credentialId } = credentialIdParamSchema.parse(req.params);
      const body = reviewCredentialSchema.parse(req.body);
      const user = await this.adminUserService.reviewCredential(id, credentialId, body);
      res.status(200).json({
        success: true,
        message:
          body.action === "approve"
            ? "Credential approved successfully"
            : "Credential rejected and resubmission requested",
        data: { user }
      });
    } catch (error) {
      next(error);
    }
  };
  deleteUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = userIdParamSchema.parse(req.params);
      await this.adminUserService.deleteUser(id, req.user?.userId);
      res.status(200).json({
        success: true,
        message: "User deleted successfully"
      });
    } catch (error) {
      next(error);
    }
  };
}
