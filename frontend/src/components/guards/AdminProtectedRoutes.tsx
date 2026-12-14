
import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAppSelector } from "../../store/hooks"
import { ROUTES } from "../../constants/routes.constants"


export const AdminProtectedRoutes = () => {
    const location = useLocation()
    const  { user , isInitialized , isAuthenticated} = useAppSelector((state)=>state.auth)
    if(!isInitialized){
        return <div><h1>Loading</h1></div>
    }
    if(!isAuthenticated){
        return <Navigate to = {ROUTES.LOGIN}  state = { {from : location} } replace  />
    }
    if(user?.roles === 'user'){
         return <Navigate to={ROUTES.HOME} replace />;
    }
    if(user?.roles === 'admin'){
         return <Outlet />;
    }
 
}