import { Request, Response, NextFunction } from "express";
import { IUserService } from "../../services/interfaces/user.service.interface.js";
import { IUserController } from "../interfaces/user.controller.interface.js";
import { AppError } from "../../errors/app-errors.js";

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
        next(error)
    }
  }
}
