import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { validateFile } from "../../../utils/file.util";
import { AVATAR_ACCEPT, AVATAR_UPLOAD_RULE } from "../../../constants/upload.constants";
import { formatFileSize, getInitials } from "../../../utils/format.utils";
import { getErrorMessage } from "../../../utils/error.utils";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";

interface AvatarUploadFieldProps {
  fullName: string;
  currentAvatarUrl: string;
  onFileSelected?: (file: File) => Promise<void> | void;
  onRemove?: () => void;
  isUploading?: boolean;
}

export const AvatarUploadField = ({ fullName, currentAvatarUrl, onFileSelected, onRemove, isUploading = false }: AvatarUploadFieldProps) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [failedRemoteUrl, setFailedRemoteUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!localPreviewUrl) return;
    return () => {
      URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  const remoteUrl = currentAvatarUrl.trim();
  const displayUrl = localPreviewUrl ?? (remoteUrl && failedRemoteUrl !== remoteUrl ? remoteUrl : null);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const validationError = validateFile(file, AVATAR_UPLOAD_RULE);
    if (validationError) {
      setError(validationError);
      setSuccess(null);
      return;
    }

    setError(null);
    setSuccess(null);
    setSelectedFile(file);
    setLocalPreviewUrl(URL.createObjectURL(file));

    if (!onFileSelected) return;

    try {
      await onFileSelected(file);
      setSelectedFile(null);
      setLocalPreviewUrl(null);
      setSuccess("Profile photo updated.");
    } catch (err) {
      setSelectedFile(null);
      setLocalPreviewUrl(null);
      setError(getErrorMessage(err, "Failed to upload avatar"));
    }
  };
  const handleRemove = () => {
    setError(null);
    setSuccess(null);
    setSelectedFile(null);
    setLocalPreviewUrl(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
    onRemove?.();
  };

  return (
       <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:gap-5">
      {/* Circular avatar + hover camera overlay */}
      <div className="relative h-20 w-20 shrink-0">
        {displayUrl ? (
          <img
            src={displayUrl}
            alt={fullName || "Avatar preview"}
            onError={() => {
              if (!localPreviewUrl && remoteUrl) {
                setFailedRemoteUrl(remoteUrl);
              }
            }}
            className="h-20 w-20 rounded-full border-4 border-white object-cover shadow-sm"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-indigo-500 to-purple-500 text-xl font-extrabold text-white shadow-sm">
            {getInitials(fullName)}
          </div>
        )}

        <button
          type="button"
          disabled={isUploading}
          onClick={() => inputRef.current?.click()}
          aria-label="Choose profile photo"
          className="absolute right-0 bottom-0 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isUploading ? (
            <Loader2 size={13} className="animate-spin" />
          ) : (
            <Camera size={13} />
          )}
        </button>

        <input
          ref={inputRef}
          type="file"
          accept={AVATAR_ACCEPT}
          onChange={(e) => void handleFileChange(e)}
          className="hidden"
        />
      </div>

      {/* Instructions & actions */}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div>
          <span className="text-sm font-bold text-slate-900">
            Profile Picture
          </span>
          <p className="text-xs text-slate-500">
            {AVATAR_UPLOAD_RULE.allowedLabel} • Max{" "}
            {formatFileSize(AVATAR_UPLOAD_RULE.maxSizeBytes)}. Recommended:
            square 400×400 image.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isUploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Upload size={14} />
            <span>{displayUrl ? "Change Photo" : "Upload Photo"}</span>
          </button>

          {(selectedFile || remoteUrl) && (
            <button
              type="button"
              disabled={isUploading}
              onClick={handleRemove}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Trash2 size={14} />
              <span>Remove</span>
            </button>
          )}
        </div>

        {isUploading && (
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600">
            <Loader2 size={13} className="animate-spin" />
            <span>Uploading photo...</span>
          </p>
        )}

        {!isUploading && selectedFile && !error && (
          <p className="truncate text-xs font-medium text-indigo-600">
            Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
          </p>
        )}

        {success && !error && (
          <p
            role="status"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600"
          >
            <CheckCircle2 size={14} className="shrink-0" />
            <span>{success}</span>
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600"
          >
            <AlertCircle size={14} className="shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </div>
    </div>
  );
  
};
