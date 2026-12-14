import { useState, type ReactNode } from "react";
import { AdminHeader } from "../admin/AdminHeader";
import { AdminSidebar } from "../admin/AdminSidebar";
import { STORAGE_KEYS } from "../../constants/storage.constants";
import type { AdminNavKey } from "../../types/dashboard.types";
import "../admin/admin.css";

type AdminTheme = "dark" | "light";

const getInitialTheme = (): AdminTheme => {
  const saved = localStorage.getItem(STORAGE_KEYS.ADMIN_THEME);
  return saved === "light" || saved === "dark" ? saved : "dark";
};

interface AdminLayoutProps {
  activeNav: AdminNavKey;
  children: ReactNode;
}

export const AdminLayout = ({ activeNav, children }: AdminLayoutProps) => {
  const [theme, setTheme] = useState<AdminTheme>(getInitialTheme);

  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next: AdminTheme = prev === "dark" ? "light" : "dark";
      localStorage.setItem(STORAGE_KEYS.ADMIN_THEME, next);
      return next;
    });
  };

  return (
    <div className="admin-theme-root" data-admin-theme={theme}>
      <div className="admin-shell">
        <AdminSidebar activeNav={activeNav} />

        <div className="admin-main-wrap">
          <AdminHeader theme={theme} onToggleTheme={handleToggleTheme} />

          <main className="admin-content">{children}</main>
        </div>
      </div>
    </div>
  );
};