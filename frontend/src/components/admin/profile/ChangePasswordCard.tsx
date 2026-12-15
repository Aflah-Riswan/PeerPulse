import { Check, LockKeyhole, ShieldCheck } from "lucide-react";
import { PasswordField } from "./PasswordField";

export const ChangePasswordCard = () => {
  return (
    <section className="profile-card" aria-label="Change Password">
      <div className="profile-card-header">
        <div>
          <h2 className="profile-card-title">
            <LockKeyhole
              size={18}
              strokeWidth={2.3}
              style={{ color: "var(--admin-primary)" }}
            />
            <span>Change Password</span>
          </h2>
          <p className="profile-card-desc">
            A separate credential form dedicated strictly to password changes.
          </p>
        </div>
        <span
          className="badge-role badge-role-admin"
          style={{ fontSize: "0.72rem", padding: "0.22rem 0.6rem" }}
        >
          <ShieldCheck size={13} strokeWidth={2.3} />
          High Security
        </span>
      </div>

      <form>
        <div className="profile-form-grid">
          <PasswordField
            id="inputCurrentPassword"
            label="Current Password *"
            placeholder="Enter your current password"
            helperText="Authenticate your current identity before issuing changes."
          />

          <PasswordField
            id="inputNewPassword"
            label="New Password *"
            placeholder="Enter new strong password"
            helperText="Minimum 8 characters with a mix of letters, numbers, and symbols."
            minLength={8}
          />

          <PasswordField
            id="inputConfirmPassword"
            label="Confirm New Password *"
            placeholder="Re-enter new password"
            helperText="Both password fields must match exactly."
          />
        </div>

        <div className="profile-card-actions">
          <button
            type="submit"
            className="btn-admin-secondary"
            style={{ fontWeight: 700, padding: "0.62rem 1.25rem" }}
          >
            <Check size={15} strokeWidth={2.5} />
            <span>Update Password</span>
          </button>
        </div>
      </form>
    </section>
  );
};
