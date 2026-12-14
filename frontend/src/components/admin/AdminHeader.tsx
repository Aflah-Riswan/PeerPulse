import { Bell, ChevronDown, LogOut, Moon, Search, Sun } from "lucide-react";
import { useAppDispatch } from "../../store/hooks";
import { logoutUser } from "../../store/auth.slice";

interface AdminHeaderProps {
  theme: "dark" | "light";
  onToggleTheme: () => void;
}

export const AdminHeader = ({ theme, onToggleTheme }: AdminHeaderProps) => {
  const dispatch = useAppDispatch()
  return (
    <header className="admin-header">
      {/* Global Search Bar */}
      <div className="admin-header-search">
        <div className="admin-search-input-wrap">
          <Search size={17} strokeWidth={2.2} className="admin-search-icon" />
          <input
            type="text"
            className="admin-search-input"
            placeholder="Search users, transactions, circles, or sessions..."
          />
        </div>
      </div>

      {/* Header Actions */}
      <div className="admin-header-actions">
        <button
          type="button"
          className="admin-btn-icon"
          onClick={onToggleTheme}
          title="Toggle Light / Dark Mode"
        >
          {theme === "light" ? (
            <Moon size={18} strokeWidth={2.2} />
          ) : (
            <Sun size={18} strokeWidth={2.2} />
          )}
        </button>

        <button
          type="button"
          className="admin-btn-icon"
          title="System Alerts & Triage Notifications"
        >
          <Bell size={18} strokeWidth={2.2} />
          <span className="icon-dot-badge">9</span>
        </button>

        <div className="admin-profile-pill" title="Admin Account Settings">
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
            alt="Admin"
            className="admin-avatar"
          />
          <span className="admin-profile-name">Aflah (Admin)</span>
          <ChevronDown
            size={13}
            strokeWidth={2.4}
            style={{ color: "var(--admin-text-dim)" }}
          />
        </div>
         <button
          type='button'
          onClick={()=>dispatch(logoutUser())}
         >
           <LogOut 
           size={20}
           style={{color:'red'}}
           />
           
         </button>
      </div>
    </header>
  );
};
