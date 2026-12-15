import { ChevronRight, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { ROUTES } from "../../../constants/routes.constants";

export const AdminProfileHeader = () => {
  return (
    <div className="admin-page-header">
      <div>
        <nav className="admin-breadcrumb" aria-label="Breadcrumb">
          <Link to={ROUTES.ADMIN_DASHBOARD}>Admin</Link>
          <ChevronRight size={13} strokeWidth={2.4} />
          <span className="active-crumb">Admin Profile</span>
        </nav>
        <h1 className="admin-page-title">Admin Profile</h1>
        <p className="admin-page-desc">
          Manage your administrative credentials, personal details, and account security.
        </p>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <span
          className="badge-role badge-role-admin"
          style={{ padding: "0.4rem 0.8rem", fontSize: "0.78rem" }}
        >
          <ShieldCheck size={14} strokeWidth={2.3} />
          Admin
        </span>
      </div>
    </div>
  );
};
