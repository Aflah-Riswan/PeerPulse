import { LogOut, Mail, ShieldCheck, Wrench } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "../../constants/routes.constants";
import { tokenUtil } from "../../utils/token.util";
import { authService } from "../../services/auth.service";

export const HomePage = () => {
  const navigate = useNavigate();
  const user = tokenUtil.getStoredUser();

  const handleLogout = async () => {
   try {
     await authService.logout()
   } catch {
    console.log(" error found in logout : ")
   }finally {
     tokenUtil.clearAuthSession()
     navigate(ROUTES.LOGIN , {replace : true} )
   }
  };

  const formattedRoles = Array.isArray(user?.roles)
    ? user.roles.join(", ")
    : user?.roles;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50/50 to-sky-100/60 px-4 flex items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-lg shadow-sky-950/5">
        {/* Brand Mark */}
        <div className="mx-auto mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-sky-600 to-sky-400 shadow-sm shadow-sky-500/25">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-6 w-6 text-white"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M22 12h-4l-3 7L9 5l-3 7H2" />
          </svg>
        </div>

        {/* Greeting */}
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Hello, {user?.fullName || "User"}
        </h1>

        {/* Under Development Notice */}
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1 text-xs font-medium text-sky-700">
          <Wrench className="h-3.5 w-3.5 text-sky-500" />
          <span>Home page is under development</span>
        </div>

        {/* User Role & Email */}
        {user && (
          <div className="mt-6 space-y-2.5 rounded-xl border border-slate-100 bg-slate-50/80 p-4 text-left text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-slate-500">
                <ShieldCheck className="h-4 w-4 text-sky-500" />
                Role
              </span>
              <span className="font-semibold capitalize text-slate-800">
                {formattedRoles}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-slate-200/60 pt-2.5">
              <span className="flex items-center gap-2 text-slate-500">
                <Mail className="h-4 w-4 text-rose-500" />
                Email
              </span>
              <span className="truncate font-medium text-slate-800">
                {user.email}
              </span>
            </div>
          </div>
        )}

        {/* Logout Button */}
        <button
          type="button"
          onClick={handleLogout}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-rose-500/20 transition hover:bg-rose-600 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Log Out</span>
        </button>
      </div>
    </div>
  );
};