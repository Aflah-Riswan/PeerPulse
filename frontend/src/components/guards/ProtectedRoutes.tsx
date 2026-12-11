import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ROUTES } from "../../constants/routes.constants";
import { useAppSelector } from "../../store/hooks";

export const ProtectedRoute = () => {
  const location = useLocation();
  const  { isAuthenticated , isInitialized } = useAppSelector((state)=>state.auth)

  if(!isInitialized){
    return <div><h1>Loading</h1></div>
  }
  if(!isAuthenticated){
    return <Navigate to = {ROUTES.LOGIN} state={ {from : location} } replace />
  }
  return <Outlet />;
};