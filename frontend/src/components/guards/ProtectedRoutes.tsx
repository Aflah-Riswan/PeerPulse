import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ROUTES } from "../../constants/routes.constants";
import { tokenUtil } from "../../utils/token.util";

export const ProtectedRoute = () => {
  const location = useLocation();
  const isAuthenticated = Boolean(tokenUtil.getAccesstoken());

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  return <Outlet />;
};