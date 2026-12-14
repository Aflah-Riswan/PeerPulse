import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ROUTES } from "../../constants/routes.constants";
import { useAppSelector } from "../../store/hooks";


export const ProtectedRoute = () => {
  const location = useLocation();
  const  { isAuthenticated , isInitialized , user } = useAppSelector((state)=>state.auth)

  if(!isInitialized){
    return <div><h1>Loading</h1></div>
  }
  if(!isAuthenticated){
    return <Navigate to = {ROUTES.LOGIN} state={ {from : location} } replace />
  }
  if (user?.roles === "admin") {
   return <Navigate to={ROUTES.ADMIN_DASHBOARD} replace />;
  }
  return <Outlet />;
};