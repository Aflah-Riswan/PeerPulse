import type { FileValidationRule } from "../constants/upload.constants";
import { formatFileSize } from "./format.utils";

export const validateFile = (file: File, rule: FileValidationRule): string | null => {
  if (!rule.allowedMimeTypes.includes(file.type)) {
    return `${file.name} : invalid file type allowed: ${rule.allowedLabel}`;
  }
  if (file.size === 0) {
    return `${file.name}: file is empty.`;
  }
  if (file.size > rule.maxSizeBytes) {
    return `${file.name}: too large (${formatFileSize(file.size)}). Max size is ${formatFileSize(rule.maxSizeBytes)}.`;
  }
  return null
};
