import { Request } from "express";
import multer, { FileFilterCallback } from "multer";
import { AppError } from "../errors/app-errors.js";
import { UPLOAD_CONSTANTS } from "../constants/upload.constants.js";

const createFileFilter =
  (allowedMimeTypes: readonly string[], label: string) =>
  (_req: Request, file: Express.Multer.File, cb: FileFilterCallback): void => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      cb(new AppError(`Invalid file type "${file.mimetype}". Allowed: ${label}.`, 400));
      return;
    }
    cb(null, true);
  };
const storage = multer.memoryStorage();

export const uploadAvatarMiddleware = multer({
  storage,
  limits: {
    fileSize: UPLOAD_CONSTANTS.AVATAR.MAX_SIZE_BYTES,
    files: 1
  },
  fileFilter: createFileFilter(UPLOAD_CONSTANTS.AVATAR.ALLOWED_MIME_TYPES, "JPG, PNG, or WebP")
}).single(UPLOAD_CONSTANTS.AVATAR.FIELD_NAME);

export const uploadCredentialsMiddleware = multer({
  storage,
  limits: {
    fileSize: UPLOAD_CONSTANTS.CREDENTIAL.MAX_SIZE_BYTES,
    files: UPLOAD_CONSTANTS.CREDENTIAL.MAX_COUNT
  },
  fileFilter: createFileFilter(UPLOAD_CONSTANTS.CREDENTIAL.ALLOWED_MIME_TYPES, "PDF, JPG, or PNG")
}).array(UPLOAD_CONSTANTS.CREDENTIAL.FIELD_NAME, UPLOAD_CONSTANTS.CREDENTIAL.MAX_COUNT);
