import {
  BarChart3,
  CreditCard,
  ExternalLink,
  Flag,
  Globe,
  GraduationCap,
  Handshake,
  Settings,
  UserCircle,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { AdminNavKey } from "../../types/dashboard.types";

interface AdminSidebarProps {
  activeNav: AdminNavKey;
}

const MANAGEMENT_ITEMS: {
  key: AdminNavKey;
  label: string;
  to: string;
  icon: typeof BarChart3;
  badge?: string;
}[] = [
  { key: "dashboard", label: "Dashboard", to: "/admin/dashboard", icon: BarChart3 },
  { key: "users", label: "User Management", to: "/admin/users", icon: Users },
  { key: "circles", label: "Circle Management", to: "/admin/circles", icon: Globe },
  {
    key: "offers",
    label: "Active Offers / Requests",
    to: "/admin/offers",
    icon: Handshake,
  },
  {
    key: "transactions",
    label: "Transaction Management",
    to: "/admin/transactions",
    icon: CreditCard,
  },
  {
    key: "disputes",
    label: "Disputes & Reports",
    to: "/admin/disputes",
    icon: Flag,
    badge: "2",
  },
];

const CONFIG_ITEMS: {
  key: AdminNavKey;
  label: string;
  to: string;
  icon: typeof Settings;
}[] = [
  {
    key: "settings",
    label: "Settings & Taxonomy",
    to: "/admin/settings",
    icon: Settings,
  },
  { key: "profile", label: "Profile", to: "/admin/profile", icon: UserCircle },
];

export const AdminSidebar = ({ activeNav }: AdminSidebarProps) => {
  return (
    <aside className="admin-sidebar">
      {/* Brand */}
      <div className="admin-sidebar-brand">
        <div className="brand-icon-box">
          <GraduationCap size={20} strokeWidth={2.2} />
        </div>
        <div className="brand-title-wrap">
          <span className="brand-title">PeerPulse</span>
          <span className="badge-admin-pill">Admin</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="admin-nav-body admin-scrollbar">
        <span className="nav-category-title">Management</span>
        {MANAGEMENT_ITEMS.map(({ key, label, to, icon: Icon, badge }) => (
          <Link
            key={key}
            to={to}
            className={`admin-nav-item ${activeNav === key ? "active" : ""}`}
          >
            <Icon size={18} strokeWidth={2.2} />
            <span>{label}</span>
            {badge && <span className="nav-count-badge">{badge}</span>}
          </Link>
        ))}

        <span className="nav-category-title" style={{ marginTop: "0.75rem" }}>
          Platform Config
        </span>
        {CONFIG_ITEMS.map(({ key, label, to, icon: Icon }) => (
          <Link
            key={key}
            to={to}
            className={`admin-nav-item ${activeNav === key ? "active" : ""}`}
          >
            <Icon size={18} strokeWidth={2.2} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>

      {/* Footer */}
      <div className="admin-sidebar-footer">
        <Link
          to="/home"
          className="btn-sidebar-return"
          title="Switch back to User App"
        >
          <ExternalLink size={16} strokeWidth={2.2} />
          <span>Exit to PeerPulse App</span>
        </Link>
      </div>
    </aside>
  );
};
