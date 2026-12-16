export interface FileValidationRule {
  allowedMimeTypes: ReadonlyArray<string>;
  maxSizeBytes: number;
  allowedLabel: string;
}

export const AVATAR_UPLOAD_RULE: FileValidationRule = {
  allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
  maxSizeBytes: 2 * 1024 * 1024,
  allowedLabel: "JPG , PNG , or WebP",
};
export const CREDENTIAL_UPLOAD_RULE: FileValidationRule = {
  allowedMimeTypes: ["application/pdf", "image/jpeg", "image/png"],
  maxSizeBytes: 5 * 1024 * 1024,
  allowedLabel: "PDF, JPG, or PNG",
};
export const MAX_CREDENTIALS_COUNT = 5;
export const AVATAR_ACCEPT = AVATAR_UPLOAD_RULE.allowedMimeTypes.join(",");
export const CREDENTIAL_ACCEPT = CREDENTIAL_UPLOAD_RULE.allowedMimeTypes.join(",");