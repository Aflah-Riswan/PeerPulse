import { Lock, Save, User } from "lucide-react";
import { ProfileAvatarSection } from "./ProfileAvatarSection";

export const PersonalDetailsCard = () => {
  return (
    <section className="profile-card" aria-label="Personal Details">
      <div className="profile-card-header">
        <div>
          <h2 className="profile-card-title">
            <User size={18} strokeWidth={2.3} style={{ color: "var(--admin-primary)" }} />
            <span>Personal Details</span>
          </h2>
          <p className="profile-card-desc">
            Basic administrative identity and primary contact email across the platform.
          </p>
        </div>
        <span className="profile-meta-id">ID: ADM-001</span>
      </div>

      <form>
        <ProfileAvatarSection />

        <div className="profile-form-grid">
          <div className="settings-field-group">
            <label className="settings-field-label" htmlFor="adminFullName">
              Full Name *
            </label>
            <input
              type="text"
              className="admin-form-input"
              id="adminFullName"
              defaultValue="Aflah Riswan"
              placeholder="Enter full name"
              required
            />
            <p className="settings-field-subtext">
              The display name visible to staff, mentors, and in system audit logs.
            </p>
          </div>

          <div className="settings-field-group">
            <label className="settings-field-label" htmlFor="adminEmail">
              Email Address *
            </label>
            <input
              type="email"
              className="admin-form-input"
              id="adminEmail"
              defaultValue="riswanaflah@gmail.com"
              placeholder="Enter email address"
              required
            />
            <p className="settings-field-subtext">
              Used for security alerts, critical system notifications, and authentication.
            </p>
          </div>

          <div className="settings-field-group">
            <label className="settings-field-label" htmlFor="adminRole">
              Role
            </label>
            <div className="profile-role-input-wrap">
              <input
                type="text"
                className="admin-form-input"
                id="adminRole"
                defaultValue="Super Administrator"
                disabled
              />
              <Lock size={15} strokeWidth={2.3} className="profile-role-lock-icon" />
            </div>
            <p className="settings-field-subtext">
              Assigned authority tier. Role elevation must be performed via root security governance.
            </p>
          </div>
        </div>

        <div className="profile-card-actions">
          <button type="submit" className="btn-admin-primary">
            <Save size={15} strokeWidth={2.3} />
            <span>Save Profile</span>
          </button>
        </div>
      </form>
    </section>
  );
};
