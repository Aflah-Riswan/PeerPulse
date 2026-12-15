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
}
