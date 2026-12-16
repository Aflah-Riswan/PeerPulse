import { useState } from "react";
import {
  AlertCircle,
  CheckCircle,
  Eye,
  FileText,
  Loader2,
  XCircle,
} from "lucide-react";
import { adminService } from "../../../../services/admin.service";
import type {
  AdminUserCredential,
  AdminUserDetails,
} from "../../../../types/admin.types";
import { getErrorMessage } from "../../../../utils/error.utils";
import { formatDate, formatFileSize } from "../../../../utils/format.utils";

interface UserCredentialsTabProps {
  userId: string;
  credentials: AdminUserCredential[];
  onReviewed: (updatedUser: AdminUserDetails) => void;
}

interface CredentialGroupProps {
  title: string;
  badgeText: string;
  badgeColor: string;
  badgeBg: string;
  items: AdminUserCredential[];
  busyId: string | null;
  rejectingId: string | null;
  reason: string;
  onReasonChange: (value: string) => void;
  onStartReject: (id: string) => void;
  onCancelReject: () => void;
  onReview: (credentialId: string, action: "approve" | "reject") => void;
}

const CredentialGroup = ({
  title,
  badgeText,
  badgeColor,
  badgeBg,
  items,
  busyId,
  rejectingId,
  reason,
  onReasonChange,
  onStartReject,
  onCancelReject,
  onReview,
}: CredentialGroupProps) => {
  if (items.length === 0) return null;

  return (
    <div style={{ marginBottom: "1.25rem" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          marginBottom: "0.6rem",
        }}
      >
        <span
          style={{
            fontSize: "0.8rem",
            fontWeight: 700,
            color: "var(--admin-text-dim)",
            textTransform: "uppercase",
            letterSpacing: "0.04em",
          }}
        >
          {title}
        </span>
        <span
          style={{
            fontSize: "0.7rem",
            fontWeight: 700,
            padding: "0.1rem 0.45rem",
            borderRadius: 999,
            color: badgeColor,
            background: badgeBg,
          }}
        >
          {badgeText} ({items.length})
        </span>
      </div>

      <div className="doc-review-list">
        {items.map((cred) => {
          const isBusy = busyId === cred.id;
          const isRejecting = rejectingId === cred.id;

          return (
            <div
              key={cred.id || `${cred.fileUrl}-${cred.fileName}`}
              className="doc-review-row"
              style={{
                flexDirection: "column",
                alignItems: "stretch",
                gap: "0.65rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.75rem",
                  flexWrap: "wrap",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.65rem",
                    minWidth: 0,
                  }}
                >
                  <FileText size={20} style={{ color: badgeColor, flexShrink: 0 }} />
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: "0.85rem",
                        fontWeight: 700,
                        color: "var(--admin-text-main)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {cred.fileName}
                    </div>
                    <div style={{ fontSize: "0.74rem", color: "var(--admin-text-dim)" }}>
                      {cred.fileType} • {formatFileSize(cred.fileSize)} • Uploaded{" "}
                      {formatDate(cred.uploadedAt)}
                      {cred.reviewedAt && ` • Reviewed ${formatDate(cred.reviewedAt)}`}
                      {cred.rejectedAt && ` • Rejected ${formatDate(cred.rejectedAt)}`}
                    </div>
                    {cred.rejectionReason && (
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: "#ef4444",
                          marginTop: "0.2rem",
                        }}
                      >
                        Reason: {cred.rejectionReason}
                      </div>
                    )}
                  </div>
                </div>

                <div className="doc-review-actions" style={{ flexWrap: "wrap" }}>
                  <a
                    href={cred.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-admin-secondary"
                    style={{
                      padding: "0.35rem 0.65rem",
                      fontSize: "0.75rem",
                      textDecoration: "none",
                    }}
                  >
                    <Eye size={13} />
                    <span>View Document</span>
                  </a>

                  {cred.id && cred.status !== "rejected" && (
                    <button
                      type="button"
                      className="btn-admin-reject"
                      disabled={Boolean(busyId)}
                      onClick={() =>
                        isRejecting ? onCancelReject() : onStartReject(cred.id)
                      }
                      style={{ padding: "0.35rem 0.65rem", fontSize: "0.75rem" }}
                    >
                      <XCircle size={13} />
                      <span>Reject / Resubmit</span>
                    </button>
                  )}

                  {cred.id && cred.status !== "approved" && (
                    <button
                      type="button"
                      className="btn-admin-approve"
                      disabled={Boolean(busyId)}
                      onClick={() => onReview(cred.id, "approve")}
                      style={{ padding: "0.35rem 0.7rem", fontSize: "0.75rem" }}
                    >
                      {isBusy ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <CheckCircle size={13} />
                      )}
                      <span>Verify</span>
                    </button>
                  )}
                </div>
              </div>

              {isRejecting && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.5rem",
                    paddingTop: "0.5rem",
                    borderTop: "1px solid var(--admin-border-subtle)",
                  }}
                >
                  <textarea
                    rows={2}
                    value={reason}
                    onChange={(e) => onReasonChange(e.target.value)}
                    placeholder="Explain why this document was rejected and what the user should resubmit..."
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      borderRadius: "var(--admin-radius)",
                      background: "var(--admin-card-bg)",
                      border: "1px solid var(--admin-border)",
                      color: "var(--admin-text-main)",
                      fontSize: "0.78rem",
                      outline: "none",
                      resize: "vertical",
                    }}
                  />
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      gap: "0.5rem",
                    }}
                  >
                    <button
                      type="button"
                      className="btn-admin-secondary"
                      disabled={isBusy}
                      onClick={onCancelReject}
                      style={{ padding: "0.3rem 0.65rem", fontSize: "0.74rem" }}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="btn-admin-reject"
                      disabled={isBusy}
                      onClick={() => onReview(cred.id, "reject")}
                      style={{
                        padding: "0.3rem 0.75rem",
                        fontSize: "0.74rem",
                        background: "#ef4444",
                        color: "#fff",
                      }}
                    >
                      {isBusy ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <XCircle size={13} />
                      )}
                      <span>Request Resubmission</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const UserCredentialsTab = ({
  userId,
  credentials,
  onReviewed,
}: UserCredentialsTabProps) => {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (credentials.length === 0) {
    return (
      <div
        style={{
          padding: "2.5rem 1rem",
          textAlign: "center",
          color: "var(--admin-text-dim)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "0.5rem",
        }}
      >
        <XCircle size={28} />
        <span style={{ fontSize: "0.84rem" }}>
          No credentials uploaded by this user yet.
        </span>
      </div>
    );
  }

  const handleReview = async (
    credentialId: string,
    action: "approve" | "reject",
  ) => {
    const trimmedReason = reason.trim();
    if (action === "reject" && trimmedReason.length < 3) {
      setError("Please provide a rejection reason (at least 3 characters).");
      return;
    }

    setError(null);
    setBusyId(credentialId);
    try {
      const updatedUser = await adminService.reviewCredential(
        userId,
        credentialId,
        action === "reject"
          ? { action, rejectionReason: trimmedReason }
          : { action },
      );
      setRejectingId(null);
      setReason("");
      onReviewed(updatedUser);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update credential status."));
    } finally {
      setBusyId(null);
    }
  };

  const sharedGroupProps = {
    busyId,
    rejectingId,
    reason,
    onReasonChange: setReason,
    onStartReject: (id: string) => {
      setError(null);
      setRejectingId(id);
      setReason("");
    },
    onCancelReject: () => {
      setError(null);
      setRejectingId(null);
      setReason("");
    },
    onReview: (credentialId: string, action: "approve" | "reject") => {
      void handleReview(credentialId, action);
    },
  };

  return (
    <div>
      {error && (
        <div
          role="alert"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.65rem 0.85rem",
            marginBottom: "1rem",
            borderRadius: "var(--admin-radius)",
            background: "var(--admin-danger-light)",
            color: "#ef4444",
            fontSize: "0.8rem",
            fontWeight: 600,
          }}
        >
          <AlertCircle size={15} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      <CredentialGroup
        title="Pending Verification"
        badgeText="Pending Review"
        badgeColor="#f59e0b"
        badgeBg="rgba(245, 158, 11, 0.14)"
        items={credentials.filter((cred) => cred.status === "pending")}
        {...sharedGroupProps}
      />
      <CredentialGroup
        title="Verified Credentials"
        badgeText="Approved"
        badgeColor="#10b981"
        badgeBg="rgba(16, 185, 129, 0.14)"
        items={credentials.filter((cred) => cred.status === "approved")}
        {...sharedGroupProps}
      />
      <CredentialGroup
        title="Rejected Credentials"
        badgeText="Resubmission Requested"
        badgeColor="#ef4444"
        badgeBg="rgba(239, 68, 68, 0.14)"
        items={credentials.filter((cred) => cred.status === "rejected")}
        {...sharedGroupProps}
      />
    </div>
  );
};
