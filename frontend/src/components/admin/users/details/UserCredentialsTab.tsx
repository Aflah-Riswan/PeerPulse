import { Eye, FileText, XCircle } from "lucide-react";
import type { AdminUserCredential } from "../../../../types/admin.types";
import { formatDate, formatFileSize } from "../../../../utils/format.utils";

interface UserCredentialsTabProps {
  credentials: AdminUserCredential[];
}

interface CredentialGroupProps {
  title: string;
  badgeText: string;
  badgeColor: string;
  badgeBg: string;
  items: AdminUserCredential[];
}

const CredentialGroup = ({
  title,
  badgeText,
  badgeColor,
  badgeBg,
  items,
}: CredentialGroupProps) => {
  if (items.length === 0) return null;

  return (
    <div style={{ marginBottom: "1.25rem" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.6rem" }}>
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
        {items.map((cred) => (
          <div key={`${cred.fileUrl}-${cred.fileName}`} className="doc-review-row">
            <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", minWidth: 0 }}>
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
                  <div style={{ fontSize: "0.75rem", color: "#ef4444", marginTop: "0.2rem" }}>
                    Reason: {cred.rejectionReason}
                  </div>
                )}
              </div>
            </div>

            <div className="doc-review-actions">
              <a
                href={cred.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-admin-secondary"
                style={{ padding: "0.35rem 0.65rem", fontSize: "0.75rem", textDecoration: "none" }}
              >
                <Eye size={13} />
                <span>View Document</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const UserCredentialsTab = ({ credentials }: UserCredentialsTabProps) => {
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

  return (
    <div>
      <CredentialGroup
        title="Pending Verification"
        badgeText="Pending Review"
        badgeColor="#f59e0b"
        badgeBg="rgba(245, 158, 11, 0.14)"
        items={credentials.filter((cred) => cred.status === "pending")}
      />
      <CredentialGroup
        title="Verified Credentials"
        badgeText="Approved"
        badgeColor="#10b981"
        badgeBg="rgba(16, 185, 129, 0.14)"
        items={credentials.filter((cred) => cred.status === "approved")}
      />
      <CredentialGroup
        title="Rejected Credentials"
        badgeText="Rejected"
        badgeColor="#ef4444"
        badgeBg="rgba(239, 68, 68, 0.14)"
        items={credentials.filter((cred) => cred.status === "rejected")}
      />
    </div>
  );
};