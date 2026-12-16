import {
  AlertCircle,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Loader2,
  ShieldCheck,
  Trash2,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import type {
  CredentialStatus,
  UserCredentialDto,
} from "../../../types/user-profile.types";
import { getErrorMessage } from "../../../utils/error.utils";
import { formatDate, formatFileSize } from "../../../utils/format.utils";
import { CredentialDropzone } from "./CredentialDropzone";

interface SecurityVerificationSectionProps {
  credentials: UserCredentialDto[];
  isVerifiedMentor: boolean;
  onUploadCredentials: (files: File[]) => Promise<void>;
  onDeleteCredential: (credentialId: string) => Promise<void>;
  isUploadingCredentials: boolean;
}

const STATUS_STYLE_MAP: Record<
  CredentialStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Pending Review",
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  approved: {
    label: "Approved",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  rejected: {
    label: "Resubmission Requested",
    className: "border-rose-200 bg-rose-50 text-rose-700",
  },
};

const renderStatusIcon = (status: CredentialStatus) => {
  switch (status) {
    case "approved":
      return <BadgeCheck size={13} />;
    case "pending":
      return <Clock size={13} />;
    case "rejected":
      return <XCircle size={13} />;
  }
};

export const SecurityVerificationSection = ({
  credentials,
  isVerifiedMentor,
  onUploadCredentials,
  onDeleteCredential,
  isUploadingCredentials,
}: SecurityVerificationSectionProps) => {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const handleUpload = async (files: File[]) => {
    setActionError(null);
    setActionSuccess(null);
    try {
      await onUploadCredentials(files);
      setActionSuccess("Credentials uploaded successfully.");
    } catch (err) {
      setActionError(getErrorMessage(err, "Failed to upload credentials"));
      throw err;
    }
  };

  const handleDelete = async (credentialId: string) => {
    setActionError(null);
    setActionSuccess(null);
    setDeletingId(credentialId);
    try {
      await onDeleteCredential(credentialId);
      setActionSuccess("Credential deleted successfully.");
    } catch (err) {
      setActionError(getErrorMessage(err, "Failed to delete credential"));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="flex flex-col gap-6 rounded-[20px] border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <ShieldCheck size={22} className="text-indigo-500" />
          <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
            Section 2: Security &amp; Verification
          </h2>
        </div>

        {isVerifiedMentor && (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
            <BadgeCheck size={14} />
            <span>Verified Mentor</span>
          </span>
        )}
      </div>

      {/* Eligibility & Proof Upload */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-bold text-slate-900">
            Eligibility &amp; Proof Upload
          </span>
          <span className="text-xs text-slate-500">
            Documents submitted for the official &ldquo;Verified Mentor&rdquo; badge
            on your profile.
          </span>
        </div>

        {actionError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700"
          >
            <AlertCircle size={15} className="shrink-0 text-rose-600" />
            <span>{actionError}</span>
          </div>
        )}

        {actionSuccess && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-700"
          >
            <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
            <span>{actionSuccess}</span>
          </div>
        )}

        <CredentialDropzone
          existingCount={credentials.length}
          isUploading={isUploadingCredentials}
          onUpload={handleUpload}
        />
        {/* Uploaded Credentials List */}
        {credentials.length > 0 ? (
          <div className="flex flex-col gap-3">
            {credentials.map((cred) => {
              const badge = STATUS_STYLE_MAP[cred.status];
              return (
                <div
                  key={cred.id || `${cred.fileUrl}-${cred.fileName}`}
                  className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                        <FileText size={20} />
                      </div>
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-bold text-slate-900">
                          {cred.fileName}
                        </span>
                        <span className="text-xs text-slate-500">
                          {cred.fileType} • {formatFileSize(cred.fileSize)} •
                          Uploaded {formatDate(cred.uploadedAt)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold ${badge.className}`}
                      >
                        {renderStatusIcon(cred.status)}
                        <span>{badge.label}</span>
                      </span>
                      <a
                        href={cred.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
                      >
                        <Eye size={13} />
                        <span>View</span>
                      </a>
                      {cred.id && (
                        <button
                          type="button"
                          disabled={deletingId === cred.id}
                          onClick={() => void handleDelete(cred.id)}
                          aria-label={`Delete ${cred.fileName}`}
                          className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId === cred.id ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : (
                            <Trash2 size={13} />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {cred.status === "rejected" && (
                    <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                      {cred.rejectionReason && (
                        <p className="font-semibold">
                          Admin feedback: {cred.rejectionReason}
                        </p>
                      )}
                      <p className="mt-0.5">
                        Remove this document and upload an updated file above to
                        resubmit for verification.
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-slate-400">
            No credentials submitted yet.
          </p>
        )}
      </div>
    </section>
  );
};
