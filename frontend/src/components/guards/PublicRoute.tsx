import { Navigate, Outlet } from "react-router-dom";
import { ROUTES } from "../../constants/routes.constants";
import { tokenUtil } from "../../utils/token.util";

export const PublicRoute = () => {
  const isAuthenticated = Boolean(tokenUtil.getAccesstoken());

  if (isAuthenticated) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  return <Outlet />;
};