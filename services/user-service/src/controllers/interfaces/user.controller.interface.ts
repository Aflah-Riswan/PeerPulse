import { NextFunction, Request, Response } from "express";

export interface IUserController {
    getHome(req: Request , res :Response , next : NextFunction) : Promise<void>
}