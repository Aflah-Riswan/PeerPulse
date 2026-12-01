import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import OTPInput from "react-otp-input";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
} from "lucide-react";

import { ROUTES } from "../../constants/routes.constants";
import { authService } from "../../services/auth.service";
import { forgotPasswordEmailSchema, resetPasswordSchema, type ForgotPasswordEmailFormData, type ResetPasswordFormData } from "../../validators/auth.validators";
import { AuthLayout } from "../../components/layouts/AuthLayout";

type ResetStep = "email" | "otp" | "reset";

const OTP_EXPIRY_SECONDS = 300; // 5 minutes
const RESEND_COOLDOWN_SECONDS = 60; // 60 seconds

const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || fallback;
  }
  return fallback;
};

export const ForgotPasswordPage = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState<ResetStep>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpTimer, setOtpTimer] = useState(0);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const emailForm = useForm<ForgotPasswordEmailFormData>({
    resolver: zodResolver(forgotPasswordEmailSchema),
    defaultValues: { email: "" },
  });

  const resetForm = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  // Countdown timers for OTP expiry (5m) and resend cooldown (60s)
  useEffect(() => {
    if (otpTimer <= 0 && resendCooldown <= 0) return;

    const interval = setInterval(() => {
      setOtpTimer((prev) => (prev > 0 ? prev - 1 : 0));
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [otpTimer, resendCooldown]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  // Step 1: Request password reset OTP
  const handleSendOtp = async (values: ForgotPasswordEmailFormData) => {
    setErrorMessage(null);
    setInfoMessage(null);
    setIsLoading(true);

    try {
      const normalizedEmail = values.email.trim().toLowerCase();
      const response = await authService.forgotPassword({
        email: normalizedEmail,
      });

      setEmail(normalizedEmail);
      setOtp("");
      setOtpTimer(OTP_EXPIRY_SECONDS);
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setInfoMessage(
        response.message || "We sent a 6-digit verification code to your email."
      );
      setStep("otp");
    } catch (error) {
      setErrorMessage(
        getApiErrorMessage(error, "Failed to send OTP. Please try again.")
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Resend OTP during Step 2
  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isResending) return;

    setErrorMessage(null);
    setInfoMessage(null);
    setIsResending(true);

    try {
      const response = await authService.forgotPassword({ email });
      setOtp("");
      setOtpTimer(OTP_EXPIRY_SECONDS);
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setInfoMessage(
        response.message || "A new 6-digit code has been sent to your email."
      );
    } catch (error) {
      setErrorMessage(
        getApiErrorMessage(error, "Could not resend OTP. Please wait a moment.")
      );
    } finally {
      setIsResending(false);
    }
  };

  // Step 2: Verify 6-digit reset OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    if (!/^\d{6}$/.test(otp)) {
      setErrorMessage("Please enter the complete 6-digit OTP.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await authService.verifyResetOtp({ email, otp });
      setInfoMessage(
        response.message || "Email verified. Enter your new password below."
      );
      setStep("reset");
    } catch (error) {
      setErrorMessage(
        getApiErrorMessage(error, "Invalid or expired OTP. Please try again.")
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Step 3: Set new password
  const handleResetPassword = async (values: ResetPasswordFormData) => {
    setErrorMessage(null);
    setInfoMessage(null);
    setIsLoading(true);

    try {
      const response = await authService.resetPassword({
        email,
        newPassword: values.newPassword,
      });

      navigate(ROUTES.LOGIN, {
        replace: true,
        state: {
          message:
            response.message ||
            "Password reset successfully. Please log in with your new password.",
        },
      });
    } catch (error) {
      setErrorMessage(
        getApiErrorMessage(
          error,
          "Failed to reset password. Your verification may have expired."
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangeEmail = () => {
    setStep("email");
    setOtp("");
    setErrorMessage(null);
    setInfoMessage(null);
  };

  return (
    <AuthLayout activePage="forgot-password">
      <div className="w-full max-w-md mx-auto">
        {/* Back to Login */}
        <Link
          to={ROUTES.LOGIN}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-sky-600 transition mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to login</span>
        </Link>

        {/* Header */}
        <div className="mb-6">
          <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 border border-sky-100 text-sky-600">
            <KeyRound className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {step === "email" && "Forgot password?"}
            {step === "otp" && "Verify reset code"}
            {step === "reset" && "Create new password"}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {step === "email" &&
              "Enter your registered email and we'll send you a 6-digit verification code."}
            {step === "otp" && (
              <>
                Enter the 6-digit code sent to{" "}
                <span className="font-semibold text-slate-800">{email}</span>
              </>
            )}
            {step === "reset" &&
              "Choose a strong password with at least 8 characters, uppercase, lowercase, and a number."}
          </p>
        </div>

        {/* Step Indicator */}
        <div className="mb-6 flex items-center gap-2">
          {(["email", "otp", "reset"] as ResetStep[]).map((item, idx) => {
            const stepOrder: ResetStep[] = ["email", "otp", "reset"];
            const currentIndex = stepOrder.indexOf(step);
            const isCompleted = idx < currentIndex;
            const isActive = idx === currentIndex;

            return (
              <div
                key={item}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  isCompleted
                    ? "bg-sky-600"
                    : isActive
                    ? "bg-sky-400"
                    : "bg-slate-200"
                }`}
              />
            );
          })}
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Info Alert */}
        {infoMessage && !errorMessage && (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-3 text-sm text-sky-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
            <span>{infoMessage}</span>
          </div>
        )}

        {/* STEP 1: EMAIL */}
        {step === "email" && (
          <form
            onSubmit={emailForm.handleSubmit(handleSendOtp)}
            className="space-y-4"
            noValidate
          >
            <div>
              <label
                htmlFor="reset-email"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  {...emailForm.register("email")}
                  className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                />
              </div>
              {emailForm.formState.errors.email && (
                <p className="mt-1.5 text-xs text-rose-500">
                  {emailForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-sky-600/20 transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Sending OTP...</span>
                </>
              ) : (
                <span>Send Verification Code</span>
              )}
            </button>
          </form>
        )}

        {/* STEP 2: OTP VERIFICATION */}
        {step === "otp" && (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600">
                  Enter 6-digit code
                </span>
                <button
                  type="button"
                  onClick={handleChangeEmail}
                  className="font-medium text-sky-600 hover:text-sky-700 cursor-pointer"
                >
                  Change email
                </button>
              </div>

              <OTPInput
                value={otp}
                onChange={setOtp}
                numInputs={6}
                shouldAutoFocus
                inputType="tel"
                containerStyle="flex items-center justify-between gap-2"
                inputStyle={{ width: "2.75rem" }}
                renderInput={(props) => (
                  <input
                    {...props}
                    className="h-12 rounded-xl border border-slate-300 bg-white text-center text-lg font-semibold text-slate-900 shadow-xs transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  />
                )}
              />

              {/* Expiry Timer & Resend Control */}
              <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                <span>
                  {otpTimer > 0 ? (
                    <>
                      Code expires in{" "}
                      <span className="font-semibold text-slate-700">
                        {formatTime(otpTimer)}
                      </span>
                    </>
                  ) : (
                    <span className="font-medium text-rose-500">
                      OTP expired. Please request a new code.
                    </span>
                  )}
                </span>

                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendCooldown > 0 || isResending}
                  className="inline-flex items-center gap-1 font-semibold text-sky-600 hover:text-sky-700 disabled:cursor-not-allowed disabled:text-slate-400 cursor-pointer"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${
                      isResending ? "animate-spin" : ""
                    }`}
                  />
                  <span>
                    {resendCooldown > 0
                      ? `Resend in ${resendCooldown}s`
                      : "Resend OTP"}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || otp.length !== 6}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-sky-600/20 transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <span>Verify Code</span>
              )}
            </button>
          </form>
        )}

        {/* STEP 3: NEW PASSWORD */}
        {step === "reset" && (
          <form
            onSubmit={resetForm.handleSubmit(handleResetPassword)}
            className="space-y-4"
            noValidate
          >
            <div>
              <label
                htmlFor="new-password"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                New password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="new-password"
                  type={showNewPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Enter new password"
                  {...resetForm.register("newPassword")}
                  className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={
                    showNewPassword ? "Hide password" : "Show password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {resetForm.formState.errors.newPassword && (
                <p className="mt-1.5 text-xs text-rose-500">
                  {resetForm.formState.errors.newPassword.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirm-new-password"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Confirm new password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="confirm-new-password"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Re-enter new password"
                  {...resetForm.register("confirmPassword")}
                  className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {resetForm.formState.errors.confirmPassword && (
                <p className="mt-1.5 text-xs text-rose-500">
                  {resetForm.formState.errors.confirmPassword.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-sky-600/20 transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Updating Password...</span>
                </>
              ) : (
                <span>Reset Password</span>
              )}
            </button>
          </form>
        )}
      </div>
    </AuthLayout>
  );
};