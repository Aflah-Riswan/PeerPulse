import { Navigate, Outlet } from "react-router-dom";
import { ROUTES } from "../../constants/routes.constants";
import { useAppSelector } from "../../store/hooks";


export const PublicRoute = () => {
  const { isAuthenticated, isInitialized , user } = useAppSelector((state) => state.auth);
  if (!isInitialized) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Loading...</div>;
  }
  if (isAuthenticated) {
    const target = user?.roles === 'admin' ? ROUTES.ADMIN_DASHBOARD:  ROUTES.HOME
    return <Navigate to={target} replace />;
  }
  return <Outlet />;
};
