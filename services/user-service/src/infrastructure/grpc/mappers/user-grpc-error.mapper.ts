import { status, type ServiceError } from "@grpc/grpc-js";
import { AppError } from "../../../errors/app-errors.js";

export const toGrpcServiceError = (error: unknown): ServiceError => {
  const err = new Error(
    error instanceof Error ? error.message : "Internal server error"
  ) as ServiceError;

  if (error instanceof AppError) {
    if (error.statusCode === 400) err.code = status.INVALID_ARGUMENT;
    else if (error.statusCode === 404) err.code = status.NOT_FOUND;
    else if (error.statusCode === 403) err.code = status.PERMISSION_DENIED;
    else if (error.statusCode === 401) err.code = status.UNAUTHENTICATED;
    else err.code = status.INTERNAL;
  } else {
    err.code = status.INTERNAL;
  }

  err.details = err.message;
  return err;
};
