import { useState } from "react";
import {
  AlertCircle,
  BadgeCheck,
  Calendar,
  CheckCircle,
  Code2,
  Eye,
  FileText,
  Files,
  Loader2,
  X,
  XCircle,
} from "lucide-react";
import { adminService } from "../../../services/admin.service";
import type { AdminUserDetails } from "../../../types/admin.types";
import type { PendingVerificationItem } from "../../../types/dashboard.types";
import { getErrorMessage } from "../../../utils/error.utils";
import {
  formatDate,
  formatFileSize,
  getInitials,
} from "../../../utils/format.utils";

interface VerificationDetailModalProps {
  verification: PendingVerificationItem | null;
  onClose: () => void;
  onReviewed: (updatedUser: AdminUserDetails, reviewedCredentialId: string) => void;
}

export const VerificationDetailModal = ({
  verification,
  onClose,
  onReviewed,
}: VerificationDetailModalProps) => {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!verification) return null;

  const handleReview = async (
    credentialId: string,
    action: "approve" | "reject",
  ) => {
    const trimmedReason = reason.trim();
    if (action === "reject" && trimmedReason.length < 3) {
      setError("Please enter a reason (at least 3 characters) for resubmission.");
      return;
    }

    setError(null);
    setBusyId(credentialId);
    try {
      const updatedUser = await adminService.reviewCredential(
        verification.userId,
        credentialId,
        action === "reject"
          ? { action, rejectionReason: trimmedReason }
          : { action },
      );
      setRejectingId(null);
      setReason("");
      onReviewed(updatedUser, credentialId);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to submit credential review."));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div
      className="admin-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busyId) onClose();
      }}
    >
      <div
        className="admin-modal-card"
        style={{ maxWidth: 660 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="verificationModalTitle"
      >
        <div className="admin-modal-header">
          <div>
            <div className="admin-modal-title" id="verificationModalTitle">
              <BadgeCheck size={20} style={{ color: "var(--admin-primary)" }} />
              <span>Mentor Credential Review</span>
            </div>
            <div className="admin-modal-sub">{verification.email}</div>
          </div>
          <button
            type="button"
            className="btn-close-admin-modal"
            onClick={onClose}
            disabled={Boolean(busyId)}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="admin-modal-body">
          {error && (
            <div
              role="alert"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.65rem 0.85rem",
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

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              background: "var(--admin-input-bg)",
              border: "1px solid var(--admin-border-subtle)",
              borderRadius: "var(--admin-radius)",
              padding: "0.85rem 1rem",
            }}
          >
            {verification.avatarUrl ? (
              <img
                src={verification.avatarUrl}
                alt={verification.fullName}
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "2px solid var(--admin-primary)",
                }}
              />
            ) : (
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: "50%",
                  background: "var(--admin-primary)",
                  color: "#ffffff",
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {getInitials(verification.fullName)}
              </div>
            )}
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <h4
                  style={{
                    fontSize: "1.05rem",
                    fontWeight: 800,
                    color: "var(--admin-text-main)",
                    margin: 0,
                  }}
                >
                  {verification.fullName}
                </h4>
                <span
                  style={{
                    fontSize: "0.72rem",
                    padding: "0.1rem 0.45rem",
                    borderRadius: 999,
                    background: "rgba(245, 158, 11, 0.15)",
                    color: "#fbbf24",
                    fontWeight: 700,
                  }}
                >
                  Pending Review
                </span>
              </div>
              <div
                style={{
                  fontSize: "0.78rem",
                  color: "var(--admin-text-dim)",
                  marginTop: "0.25rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.35rem",
                }}
              >
                <Calendar size={13} /> Date Joined:{" "}
                <span style={{ color: "var(--admin-text-muted)" }}>
                  {formatDate(verification.joinedAt)}
                </span>
              </div>
            </div>
          </div>

          {verification.highlightedSkills.length > 0 && (
            <div>
              <div
                style={{
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  color: "var(--admin-text-main)",
                  marginBottom: "0.4rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.35rem",
                }}
              >
                <Code2 size={15} style={{ color: "var(--admin-primary)" }} />
                <span>Declared Skills &amp; Domain Expertise:</span>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                {verification.highlightedSkills.map((skill, index) => (
                  <span key={`${skill}-${index}`} className="skill-pill">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div>
            <div
              style={{
                fontSize: "0.82rem",
                fontWeight: 700,
                color: "var(--admin-text-main)",
                marginBottom: "0.45rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                <Files size={15} style={{ color: "#60a5fa" }} />
                <span>Uploaded Documents &amp; Credentials:</span>
              </div>
              <span style={{ fontSize: "0.74rem", color: "var(--admin-text-dim)" }}>
                {verification.documents.length} Document
                {verification.documents.length === 1 ? "" : "s"} pending
              </span>
            </div>

            <div className="doc-review-list">
              {verification.documents.map((doc) => {
                const isBusy = busyId === doc.id;
                const isRejecting = rejectingId === doc.id;

                return (
                  <div
                    key={doc.id || `${doc.fileUrl}-${doc.fileName}`}
                    className="doc-review-row"
                    style={{ flexDirection: "column", alignItems: "stretch", gap: "0.65rem" }}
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
                        <FileText size={20} style={{ color: "#f59e0b", flexShrink: 0 }} />
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: "0.84rem",
                              fontWeight: 700,
                              color: "var(--admin-text-main)",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {doc.fileName}
                          </div>
                          <div
                            style={{
                              fontSize: "0.72rem",
                              color: "var(--admin-text-dim)",
                            }}
                          >
                            {doc.fileType} • {formatFileSize(doc.fileSize)} • Uploaded{" "}
                            {formatDate(doc.uploadedAt)}
                          </div>
                        </div>
                      </div>

                      <div className="doc-review-actions" style={{ flexWrap: "wrap" }}>
                        <a
                          href={doc.fileUrl}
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
                          <span>View</span>
                        </a>

                        {doc.id && (
                          <>
                            <button
                              type="button"
                              className="btn-admin-reject"
                              disabled={Boolean(busyId)}
                              onClick={() => {
                                setError(null);
                                if (isRejecting) {
                                  setRejectingId(null);
                                  setReason("");
                                } else {
                                  setRejectingId(doc.id);
                                  setReason("");
                                }
                              }}
                              style={{ padding: "0.35rem 0.65rem", fontSize: "0.75rem" }}
                            >
                              <XCircle size={13} />
                              <span>Reject / Resubmit</span>
                            </button>

                            <button
                              type="button"
                              className="btn-admin-approve"
                              disabled={Boolean(busyId)}
                              onClick={() => void handleReview(doc.id, "approve")}
                              style={{ padding: "0.35rem 0.7rem", fontSize: "0.75rem" }}
                            >
                              {isBusy ? (
                                <Loader2 size={13} className="animate-spin" />
                              ) : (
                                <CheckCircle size={13} />
                              )}
                              <span>Verify</span>
                            </button>
                          </>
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
                          onChange={(e) => setReason(e.target.value)}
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
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
                          <button
                            type="button"
                            className="btn-admin-secondary"
                            disabled={isBusy}
                            onClick={() => {
                              setRejectingId(null);
                              setReason("");
                              setError(null);
                            }}
                            style={{ padding: "0.3rem 0.65rem", fontSize: "0.74rem" }}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            className="btn-admin-reject"
                            disabled={isBusy}
                            onClick={() => void handleReview(doc.id, "reject")}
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
        </div>

        <div className="admin-modal-footer">
          <button
            type="button"
            className="btn-admin-secondary"
            onClick={onClose}
            disabled={Boolean(busyId)}
          >
            <span>Close</span>
          </button>
        </div>
      </div>
    </div>
  );
};
