import {
  BadgeCheck,
  Clock,
  CloudUpload,
  Eye,
  FileText,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import type {
  CredentialStatus,
  UserCredentialDto,
} from "../../../types/user-profile.types";
import { formatDate, formatFileSize } from "../../../utils/format.utils";

interface SecurityVerificationSectionProps {
  credentials: UserCredentialDto[];
  isVerifiedMentor: boolean;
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
    label: "Rejected",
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
}: SecurityVerificationSectionProps) => {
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

        <div className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 px-6 py-7 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
            <CloudUpload size={24} />
          </div>
          {/* <span className="text-sm font-bold text-slate-800">
            Credential uploads coming soon
          </span> */}
          <p className="max-w-md text-xs text-slate-500">
            Document upload (PDF, JPG, PNG) will be enabled once file storage is
            configured on the backend.
          </p>
        </div>

        {/* Uploaded Credentials List */}
        {credentials.length > 0 ? (
          <div className="flex flex-col gap-3">
            {credentials.map((cred) => {
              const badge = STATUS_STYLE_MAP[cred.status];
              return (
                <div
                  key={`${cred.fileUrl}-${cred.fileName}`}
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
                    </div>
                  </div>

                  {cred.rejectionReason && (
                    <p className="text-xs font-medium text-rose-600">
                      Rejection reason: {cred.rejectionReason}
                    </p>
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
