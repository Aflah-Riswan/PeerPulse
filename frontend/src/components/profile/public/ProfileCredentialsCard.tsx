import {
  BadgeCheck,
  Clock,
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

interface ProfileCredentialsCardProps {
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

export const ProfileCredentialsCard = ({
  credentials,
  isVerifiedMentor,
}: ProfileCredentialsCardProps) => {
  return (
    <section className="flex flex-col gap-5 rounded-[20px] border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <ShieldCheck size={20} className="text-indigo-500" />
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
              Uploaded Credentials
            </h2>
            <p className="text-xs font-medium text-slate-500 sm:text-sm">
              Documents submitted for mentor verification and their review status
            </p>
          </div>
        </div>

        {isVerifiedMentor && (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            <BadgeCheck size={14} />
            <span>Verified Mentor</span>
          </span>
        )}
      </div>

      {credentials.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-8 text-center">
          <FileText size={24} className="text-slate-400" />
          <p className="text-sm font-bold text-slate-700">
            No credentials uploaded yet
          </p>
          <p className="max-w-md text-xs text-slate-500">
            Switch to <strong>Edit Profile &amp; Settings</strong> above to upload
            certificates or degree documents for mentor verification.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {credentials.map((cred) => {
            const badge = STATUS_STYLE_MAP[cred.status];
            return (
              <li
                key={cred.id || `${cred.fileUrl}-${cred.fileName}`}
                className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5"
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

                  <div className="flex flex-wrap items-center gap-2">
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

                {cred.status === "rejected" && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                    {cred.rejectionReason && (
                      <p className="font-semibold">
                        Admin feedback: {cred.rejectionReason}
                      </p>
                    )}
                    <p className="mt-0.5">
                      Open <strong>Edit Profile &amp; Settings</strong> to delete
                      this file and upload a new document to resubmit.
                    </p>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
