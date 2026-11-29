
import type { NextFunction, Request, Response } from "express";

export interface INotificationController {
    sendOtpEmail(req:Request , res :Response ,next:NextFunction) : Promise<void>
}