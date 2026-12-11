import { Navigate, Outlet } from "react-router-dom";
import { ROUTES } from "../../constants/routes.constants";
import { useAppSelector } from "../../store/hooks";

export const PublicRoute = () => {
  const { isAuthenticated, isInitialized } = useAppSelector((state) => state.auth);
  if (!isInitialized) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Loading...</div>;
  }
  if (isAuthenticated) {
    return <Navigate to={ROUTES.HOME} replace />;
  }
  return <Outlet />;
};
