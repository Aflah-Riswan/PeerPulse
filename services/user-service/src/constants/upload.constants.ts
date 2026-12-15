export const UPLOAD_CONSTANTS = {
  AVATAR: {
    FIELD_NAME: "avatar",
    FOLDER: "avatars",
    MAX_SIZE_BYTES: 2 * 1024 * 1024, // 2 MB
    ALLOWED_MIME_TYPES: ["image/jpeg", "image/png", "image/webp"] as readonly string[]
  },
  CREDENTIAL: {
    FIELD_NAME: "credentials",
    FOLDER: "credentials",
    MAX_SIZE_BYTES: 5 * 1024 * 1024, // 5 MB
    MAX_COUNT: 5,
    ALLOWED_MIME_TYPES: ["application/pdf", "image/jpeg", "image/png"] as readonly string[]
  }
} as const;

export const MIME_TO_EXTENSION: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf"
};
