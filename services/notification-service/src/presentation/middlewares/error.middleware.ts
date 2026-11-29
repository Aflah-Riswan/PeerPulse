import type { NextFunction, Request, Response } from "express";
import {  ZodError } from "zod";
import { AppError } from "../../errors/app.error.js";

export const errorMiddleware = (err : unknown , _req:Request , res : Response , _next: NextFunction) : void => {
  if(err instanceof ZodError) {
    res.status(400).json({
        success : false,
        message : "validation Failed",
        errors : err.flatten().fieldErrors
    })
    return
  }

  if(err instanceof AppError) {
   res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
    return;
  }
  console.error("Unhandled error:", err);

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}