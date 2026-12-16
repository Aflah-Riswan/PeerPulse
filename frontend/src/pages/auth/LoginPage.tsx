import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { AuthLayout } from "../../components/layouts/AuthLayout";
import { ROUTES } from "../../constants/routes.constants";
import { authService } from "../../services/auth.service";
import { getErrorMessage } from "../../utils/error.utils";
import { tokenUtil } from "../../utils/token.util";
import { loginSchema, type LoginFormData } from "../../validators/auth.validators";
import { clearLogoutReason, setCredentials } from "../../store/auth.slice";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { API_ENDPOINTS } from "../../constants/api.constants";

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const [serverError, setServerError] = useState<string | null>(null);
  const logoutReason = useAppSelector((state) => state.auth.logoutReason);
  const displayedError = serverError ?? logoutReason;
  const [infoMessage, setInfoMessage] = useState<string | null>((location.state as { message?: string } | null)?.message ?? null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setServerError(null);
    setInfoMessage(null);
    dispatch(clearLogoutReason());

    try {
      const response = await authService.login({
        email: data.email,
        password: data.password,
      });
      if (!response.data) {
        throw new Error("Missing authentication data in server response.");
      }

      tokenUtil.setAccessToken(response.data.accessToken);
      dispatch(setCredentials(response.data.user));
      const target = response.data.user?.roles === 'admin' ? ROUTES.ADMIN_DASHBOARD :  ROUTES.HOME
      navigate(target, { replace: true });
    } catch (error) {
      setServerError(getErrorMessage(error, "Login failed. Please check your credentials."));
    }
  };

  const inputBaseClass =
    "w-full rounded-xl bg-slate-50/90 border border-slate-200/90 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 transition focus:bg-white focus:border-sky-500 focus:outline-none focus:ring-3 focus:ring-sky-500/15";

  return (
    <AuthLayout activePage="login">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Log In</h2>
        <p className="mt-1 text-xs text-slate-500">Welcome back! Sign in to join your PeerPulse circles</p>
      </div>

      {infoMessage && (
        <div
          role="status"
          className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{infoMessage}</span>
        </div>
      )}

      {displayedError && (
        <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          {displayedError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {/* Email Address */}
        <div>
          <label htmlFor="email" className="sr-only">
            Email Address
          </label>
          <input id="email" type="email" placeholder="Email Address" className={inputBaseClass} {...register("email")} />
          {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="sr-only">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              className={`${inputBaseClass} pr-10`}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <div className="mt-1.5 flex items-center justify-between gap-2">
            {errors.password ? <p className="text-xs text-rose-600">{errors.password.message}</p> : <span />}
            <Link to={ROUTES.FORGOT_PASSWORD} className="text-xs font-medium text-sky-600 hover:text-sky-700 transition">
              Forgot password?
            </Link>
          </div>
        </div>

        {/* Primary Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-gradient-to-r from-sky-500 to-blue-500 py-3 text-sm font-semibold text-white shadow-md shadow-sky-500/25 hover:from-sky-600 hover:to-blue-600 disabled:opacity-60 transition flex items-center justify-center gap-2 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Logging in...
            </>
          ) : (
            "Log In"
          )}
        </button>

        {/* Secondary Sign Up Option */}
        <div className="pt-1 text-center space-y-3">
          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-slate-100" />
            <span className="bg-white px-3 text-xs text-slate-400">Or</span>
            <div className="w-full border-t border-slate-100" />
          </div>

          <Link
            to={ROUTES.SIGNUP}
            className="block w-full rounded-xl bg-slate-50 border border-slate-200/80 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
          >
            Create an Account
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
};
