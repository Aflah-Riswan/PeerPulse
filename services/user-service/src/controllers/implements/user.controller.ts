import { Request, Response, NextFunction } from "express";
import { IUserService } from "../../services/interfaces/user.service.interface.js";
import { IUserController } from "../interfaces/user.controller.interface.js";
import { AppError } from "../../errors/app-errors.js";
import { UpdateUserProfileInput } from "../../types/user-profile.types.js";
import { ChangePasswordDto } from "../../validators/user.validators.js";

export class UserController implements IUserController {
  constructor(private readonly userService: IUserService) {}
  getHome = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError("Authentication required. Please log in", 401);
      }
      const user = await this.userService.getHomeData(req.user.userId);

      res.status(200).json({
        success: true,
        message: "Welcome to home",
        data: {
          user
        }
      });
    } catch (error) {
      next(error);
    }
  };

  changePassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError("Authentication required. Please log in", 401);
      }
      const payload = req.body as ChangePasswordDto;
      await this.userService.changePassword(req.user.userId, payload);
      res.status(200).json({
        success: true,
        message: "Password updated successfully"
      });
    } catch (error) {
      next(error);
    }
  };
  getUserProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user?.userId) {
        throw new AppError("Authentication is Required", 401);
      }
      const user = await this.userService.getUserProfile(req.user.userId);
      res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        data: {
          user
        }
      });
    } catch (error) {
      next(error);
    }
  };
  updateUserProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError("Authentication Required , please log in", 401);
      }
      const payload = req.body as UpdateUserProfileInput;
      const user = await this.userService.updateUserProfile(req.user.userId, payload);
      res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        data: {
          user
        }
      });
    } catch (error) {
      next(error);
    }
  };
  uploadAvatar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError("Authentication required. Please log in", 401);
      }
      if (!req.file) {
        throw new AppError("Please select an image file to upload", 400);
      }
      const user = await this.userService.uploadAvatar(req.user.userId, req.file);
      res.status(200).json({
        success: true,
        message: "Avatar uploaded successfully",
        data: {
          user
        }
      });
    } catch (error) {
      next(error);
    }
  };

  uploadCredentials = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError("Authentication required. Please log in", 401);
      }
      const files = Array.isArray(req.files) ? req.files : [];
      if (files.length === 0) {
        throw new AppError("Please select at least one credential file to upload", 400);
      }
      const user = await this.userService.uploadCredentials(req.user.userId, files);
      res.status(200).json({
        success: true,
        message: "Credentials uploaded successfully",
        data: {
          user
        }
      });
    } catch (error) {
      next(error);
    }
  };

  deleteCredential = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError("Authentication required. Please log in", 401);
      }
      const rawId = req.params.credentialId;
      const credentialId = typeof rawId === "string" ? rawId.trim() : "";
      if (!/^[0-9a-fA-F]{24}$/.test(credentialId)) {
        throw new AppError("Invalid credential ID format", 400);
      }
      const user = await this.userService.deleteCredential(req.user.userId, credentialId);
      res.status(200).json({
        success: true,
        message: "Credential deleted successfully",
        data: {
          user
        }
      });
    } catch (error) {
      next(error);
    }
  };
}
