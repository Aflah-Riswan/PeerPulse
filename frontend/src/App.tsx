import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { PublicRoute } from "./components/guards/PublicRoute";
import { ROUTES } from "./constants/routes.constants";
import { LoginPage } from "./pages/auth/LoginPage";
import { SignupPage } from "./pages/auth/SignupPage";
import { HomePage } from "./pages/home/HomePage";
import { UserProfilePage } from "./pages/profile/UserProfilePage";
import { ProtectedRoute } from "./components/guards/ProtectedRoutes";
import { ForgotPasswordPage } from "./pages/auth/ForgotPasswordPage";
import { useAppDispatch } from "./store/hooks";
import { useEffect } from "react";
import { setUnauthorizedHandler } from "./services/axios.instance";
import { clearCredentials, initializeAuth } from "./store/auth.slice";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminUsersPage } from "./pages/admin/AdminUsersPage";
import { AdminProtectedRoutes } from "./components/guards/AdminProtectedRoutes";
import { AdminUserDetailsPage } from "./pages/admin/AdminUserDetailsPage";
import { AdminProfilePage } from "./pages/admin/AdminProfilePage";

export function App() {
  const dispatch = useAppDispatch();
  useEffect(() => {
    setUnauthorizedHandler(() => {
      dispatch(clearCredentials());
    });
    void dispatch(initializeAuth());
    return () => setUnauthorizedHandler(null);
  }, [dispatch]);
  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.ROOT} element={<Navigate to={ROUTES.HOME} replace />} />

        <Route element={<PublicRoute />}>
          <Route path={ROUTES.SIGNUP} element={<SignupPage />} />
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
          <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path={ROUTES.HOME} element={<HomePage />} />
          <Route path={ROUTES.USER_PROFILE} element={<UserProfilePage />} />
        </Route>

        <Route element={<AdminProtectedRoutes/>}>
          <Route path={ROUTES.ADMIN_DASHBOARD} element={<AdminDashboardPage />} />
          <Route path={ROUTES.ADMIN_USER} element={<AdminUsersPage />} />
          <Route path={ROUTES.ADMIN_USER_DETAILS} element={<AdminUserDetailsPage/>} />
          <Route path={ROUTES.ADMIN_PROFILE} element={<AdminProfilePage />} />
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
