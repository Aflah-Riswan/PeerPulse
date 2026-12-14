import {
  BadgeCheck,
  Calendar,
  CheckCircle,
  Code2,
  Eye,
  FileText,
  Files,
  X,
  XCircle,
} from "lucide-react";
import type { PendingVerificationItem } from "../../../types/dashboard.types";
import {
  formatDate,
  formatFileSize,
  getInitials,
} from "../../../utils/format.utils";

interface VerificationDetailModalProps {
  verification: PendingVerificationItem | null;
  onClose: () => void;
}

export const VerificationDetailModal = ({
  verification,
  onClose,
}: VerificationDetailModalProps) => {
  if (!verification) return null;

  return (
    <div
      className="admin-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="admin-modal-card"
        style={{ maxWidth: 640 }}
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
            <div className="admin-modal-sub">
              {verification.email}
            </div>
          </div>
          <button
            type="button"
            className="btn-close-admin-modal"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="admin-modal-body">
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
                {verification.highlightedSkills.map((skill) => (
                  <span key={skill} className="skill-pill">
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
                {verification.documents.length === 1 ? "" : "s"} attached
              </span>
            </div>

            <div className="doc-review-list">
              {verification.documents.map((doc) => (
                <div
                  key={`${doc.fileUrl}-${doc.fileName}`}
                  className="doc-review-row"
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                    <FileText size={20} style={{ color: "#ef4444", flexShrink: 0 }} />
                    <div>
                      <div
                        style={{
                          fontSize: "0.84rem",
                          fontWeight: 700,
                          color: "var(--admin-text-main)",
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
                  <div className="doc-review-actions">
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
                      <span>View Document</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="admin-modal-footer">
          <button
            type="button"
            className="btn-admin-secondary"
            onClick={onClose}
          >
            <span>Close</span>
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <button
              type="button"
              className="btn-admin-reject"
              style={{ padding: "0.55rem 1rem" }}
              onClick={onClose}
              title="Credential review endpoint not connected yet"
            >
              <XCircle size={15} />
              <span>Reject Verification</span>
            </button>
            <button
              type="button"
              className="btn-admin-approve"
              style={{
                background: "#10b981",
                color: "#fff",
                border: "none",
                padding: "0.55rem 1.15rem",
              }}
              onClick={onClose}
              title="Credential review endpoint not connected yet"
            >
              <CheckCircle size={15} />
              <span>Accept Verification</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};