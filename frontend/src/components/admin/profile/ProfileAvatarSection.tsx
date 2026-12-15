import { Camera, RotateCcw, Upload } from "lucide-react";

const DEFAULT_AVATAR_URL =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&auto=format&fit=crop&q=80";

export const ProfileAvatarSection = () => {
  return (
    <div className="profile-avatar-row">
      <div className="profile-avatar-wrap">
        <img
          src={DEFAULT_AVATAR_URL}
          alt="Admin Avatar"
          className="profile-avatar-img"
        />
        <label
          htmlFor="adminAvatarInput"
          className="profile-avatar-upload-btn"
          title="Upload Photo"
          aria-label="Upload Photo"
        >
          <Camera size={14} strokeWidth={2.3} />
        </label>
        <input
          type="file"
          id="adminAvatarInput"
          accept="image/png, image/jpeg, image/svg+xml, image/webp"
          style={{ display: "none" }}
        />
      </div>

      <div className="profile-avatar-info">
        <span className="profile-avatar-title">Profile Picture</span>
        <p className="profile-avatar-help">
          Upload a JPG, PNG, SVG or WebP image (max 2MB). A square ratio works best.
        </p>
        <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.35rem" }}>
          <label
            htmlFor="adminAvatarInput"
            className="btn-admin-secondary"
            style={{
              padding: "0.28rem 0.65rem",
              fontSize: "0.74rem",
              cursor: "pointer",
            }}
          >
            <Upload size={13} strokeWidth={2.3} />
            <span>Upload Photo</span>
          </label>
          <button
            type="button"
            className="btn-admin-secondary"
            style={{
              padding: "0.28rem 0.65rem",
              fontSize: "0.74rem",
              color: "var(--admin-text-dim)",
            }}
          >
            <RotateCcw size={13} strokeWidth={2.3} />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
};
