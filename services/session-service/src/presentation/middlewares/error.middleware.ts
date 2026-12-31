import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../../errors/app.error.js";

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: err.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message
      }))
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.code ? { code: err.code } : {})
    });
    return;
  }

  console.error("Unhandled session-service error:", err);
  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
};
