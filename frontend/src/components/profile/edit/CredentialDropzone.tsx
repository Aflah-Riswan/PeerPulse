import {
  AlertCircle,
  CloudUpload,
  FileText,
  Loader2,
  X,
} from "lucide-react";
import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import {
  CREDENTIAL_ACCEPT,
  CREDENTIAL_UPLOAD_RULE,
  MAX_CREDENTIALS_COUNT,
} from "../../../constants/upload.constants";
import { validateFile } from "../../../utils/file.util";
import { getErrorMessage } from "../../../utils/error.utils";
import { formatFileSize } from "../../../utils/format.utils";

interface StagedCredential {
  id: string;
  file: File;
}

interface CredentialDropzoneProps {
  existingCount: number;
  isUploading?: boolean;
  onUpload?: (files: File[]) => Promise<void> | void;
}

export const CredentialDropzone = ({
  existingCount,
  isUploading = false,
  onUpload,
}: CredentialDropzoneProps) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [staged, setStaged] = useState<StagedCredential[]>([]);
  const [errors, setErrors] = useState<string[]>([]);

  const remainingSlots = Math.max(
    0,
    MAX_CREDENTIALS_COUNT - existingCount - staged.length,
  );

  const addFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const nextErrors: string[] = [];
    const nextStaged: StagedCredential[] = [];
    let available = remainingSlots;

    for (const file of Array.from(fileList)) {
      if (available <= 0) {
        nextErrors.push(
          `Limit reached: you can upload at most ${MAX_CREDENTIALS_COUNT} credentials.`,
        );
        break;
      }

      const validationError = validateFile(file, CREDENTIAL_UPLOAD_RULE);
      if (validationError) {
        nextErrors.push(validationError);
        continue;
      }

      const isDuplicate = [...staged, ...nextStaged].some(
        (item) =>
          item.file.name === file.name && item.file.size === file.size,
      );
      if (isDuplicate) {
        nextErrors.push(`${file.name}: already selected.`);
        continue;
      }

      nextStaged.push({ id: crypto.randomUUID(), file });
      available -= 1;
    }

    setErrors(nextErrors);
    if (nextStaged.length > 0) {
      setStaged((prev) => [...prev, ...nextStaged]);
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    addFiles(event.target.files);
    event.target.value = "";
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault(); // Required so onDrop fires instead of opening the file
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    addFiles(event.dataTransfer.files);
  };

  const handleRemoveStaged = (id: string) => {
    setStaged((prev) => prev.filter((item) => item.id !== id));
    setErrors([]);
  };

  const handleUploadClick = async () => {
    if (staged.length === 0) return;
    if (!onUpload) {
      setErrors([
        "Files validated and queued! Backend upload endpoint will be connected next.",
      ]);
      return;
    }

    try {
      setErrors([]);
      await onUpload(staged.map((item) => item.file));
      setStaged([]);
    } catch (err) {
      setErrors([getErrorMessage(err, "Failed to upload credentials")]);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Dropzone */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed px-6 py-7 text-center transition ${
          isDragging
            ? "border-indigo-500 bg-indigo-50"
            : "border-slate-300 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50/40"
        }`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
          <CloudUpload size={24} />
        </div>
        <span className="text-sm font-bold text-slate-800">
          Drag &amp; drop files here, or click to browse
        </span>
        <p className="max-w-md text-xs text-slate-500">
          {CREDENTIAL_UPLOAD_RULE.allowedLabel} • Max{" "}
          {formatFileSize(CREDENTIAL_UPLOAD_RULE.maxSizeBytes)} each •{" "}
          {remainingSlots} of {MAX_CREDENTIALS_COUNT} slots remaining
        </p>

        <div className="mt-1 flex items-center gap-2">
          {["PDF", "JPG", "PNG"].map((fmt) => (
            <span
              key={fmt}
              className="rounded-md border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600"
            >
              {fmt}
            </span>
          ))}
        </div>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept={CREDENTIAL_ACCEPT}
          onChange={handleInputChange}
          className="hidden"
        />
      </div>

      {/* Validation messages */}
      {errors.length > 0 && (
        <ul
          role="alert"
          className="flex flex-col gap-1 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
        >
          {errors.map((msg) => (
            <li key={msg} className="inline-flex items-center gap-1.5">
              <AlertCircle size={14} className="shrink-0 text-rose-600" />
              <span>{msg}</span>
            </li>
          ))}
        </ul>
      )}

      {/* Staged files queue */}
      {staged.length > 0 && (
        <div className="flex flex-col gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/40 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-indigo-800">
              Selected for upload ({staged.length})
            </span>
            <button
              type="button"
              disabled={isUploading}
              onClick={() => void handleUploadClick()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isUploading ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <CloudUpload size={13} />
                  <span>
                    Upload {staged.length}{" "}
                    {staged.length === 1 ? "file" : "files"}
                  </span>
                </>
              )}
            </button>
          </div>

          <ul className="flex flex-col gap-2">
            {staged.map(({ id, file }) => (
              <li
                key={id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <FileText size={16} className="shrink-0 text-indigo-500" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900">
                      {file.name}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {file.type || "file"} • {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => handleRemoveStaged(id)}
                  aria-label={`Remove ${file.name}`}
                  className="cursor-pointer rounded-md p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <X size={14} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};