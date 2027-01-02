import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { PublicRoute } from "./components/guards/PublicRoute";
import { ROUTES } from "./constants/routes.constants";
import { LoginPage } from "./pages/auth/LoginPage";
import { SignupPage } from "./pages/auth/SignupPage";
import { HomePage } from "./pages/home/HomePage";
import { MyLearningsPage } from "./pages/learnings/MyLearningsPage";
import { SkillExchangePage } from "./pages/skill-exchange/SkillExchangePage";
import { LiveRoomPage } from "./pages/live-room/LiveRoomPage";
import { LiveSessionPage } from "./pages/live-room/LiveSessionPage";
import { MyTeachingsPage } from "./pages/teachings/MyTeachingsPage";
import { UserProfilePage } from "./pages/profile/UserProfilePage";
import { ProtectedRoute } from "./components/guards/ProtectedRoutes";
import { ForgotPasswordPage } from "./pages/auth/ForgotPasswordPage";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import { useEffect } from "react";
import { API_BASE_URL, API_ENDPOINTS } from "./constants/api.constants";
import { authService } from "./services/auth.service";
import { setUnauthorizedHandler } from "./services/axios.instance";
import { clearCredentials, initializeAuth } from "./store/auth.slice";
import { tokenUtil } from "./utils/token.util";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminUsersPage } from "./pages/admin/AdminUsersPage";
import { AdminProtectedRoutes } from "./components/guards/AdminProtectedRoutes";
import { AdminUserDetailsPage } from "./pages/admin/AdminUserDetailsPage";
import { AdminProfilePage } from "./pages/admin/AdminProfilePage";
import { AdminSettingsPage } from "./pages/admin/AdminSettingsPage";

export function App() {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  useEffect(() => {
    setUnauthorizedHandler((reason) => {
      dispatch(clearCredentials(reason));
    });
    void dispatch(initializeAuth());
    return () => setUnauthorizedHandler(null);
  }, [dispatch]);
  useEffect(() => {
    if (!isAuthenticated) return;

    const eventSource = new EventSource(
      `${API_BASE_URL}${API_ENDPOINTS.AUTH.EVENTS}`,
      { withCredentials: true }
    );

    eventSource.addEventListener("force-logout", (event) => {
      let reason = "Your account has been restricted by an admin.";
      try {
        const payload = JSON.parse((event as MessageEvent<string>).data) as { message?: string };
        if (payload.message) reason = payload.message;
      } catch {
        // Keep fallback message
      }

      eventSource.close();
      void authService.logout().catch(() => {});
      tokenUtil.clearAuthSession();
      dispatch(clearCredentials(reason));
    });

    return () => {
      eventSource.close();
    };
  }, [isAuthenticated, dispatch]);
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
          <Route path={ROUTES.SKILL_EXCHANGE} element={<SkillExchangePage />} />
          <Route path={ROUTES.MY_LEARNINGS} element={<MyLearningsPage />} />
          <Route path={ROUTES.MY_TEACHINGS} element={<MyTeachingsPage />} />
          <Route path={ROUTES.LIVE_ROOM} element={<LiveRoomPage />} />
          <Route path={ROUTES.LIVE_SESSION} element={<LiveSessionPage />} />
          <Route path={ROUTES.USER_PROFILE} element={<UserProfilePage />} />
        </Route>

        <Route element={<AdminProtectedRoutes/>}>
          <Route path={ROUTES.ADMIN_DASHBOARD} element={<AdminDashboardPage />} />
          <Route path={ROUTES.ADMIN_USER} element={<AdminUsersPage />} />
          <Route path={ROUTES.ADMIN_USER_DETAILS} element={<AdminUserDetailsPage/>} />
          <Route path={ROUTES.ADMIN_SETTINGS} element={<AdminSettingsPage />} />
          <Route path={ROUTES.ADMIN_PROFILE} element={<AdminProfilePage />} />
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
