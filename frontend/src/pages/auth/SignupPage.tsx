import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  MailCheck,
  ShieldCheck,
} from "lucide-react";
import OTPInput from "react-otp-input";
import { Link, useNavigate } from "react-router-dom";

import { ROUTES } from "../../constants/routes.constants";
import { authService } from "../../services/auth.service";
import { getErrorMessage } from "../../utils/error.utils";
import {
  signupSchema,
  type SignupFormData,
} from "../../validators/auth.validators";
import { AuthLayout } from "../../components/layouts/AuthLayout";

const RESEND_COOLDOWN_SECONDS = 60;

export const SignupPage = () => {
  const navigate = useNavigate();

  const [serverError, setServerError] = useState<string | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpInfo, setOtpInfo] = useState<string | null>(null);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    mode: "onChange",
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      termsAccepted: false,
    },
  });

  const emailValue = watch("email");

  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleSendOtp = async () => {
    setServerError(null);
    setOtpError(null);
    setOtpInfo(null);

    const isEmailValid = await trigger("email");
    if (!isEmailValid) return;

    setIsSendingOtp(true);
    try {
      const response = await authService.requestOtp({
        email: emailValue.trim(),
      });
      setOtpSent(true);
      setOtp("");
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setOtpInfo(response.message || "OTP sent to your email.");
    } catch (error) {
      setOtpError(
        getErrorMessage(error, "Failed to send OTP. Please try again.")
      );
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0 || isSendingOtp) return;

    setOtpError(null);
    setOtpInfo(null);
    setIsSendingOtp(true);

    try {
      const response = await authService.resendOtp({
        email: emailValue.trim(),
      });
      setOtp("");
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setOtpInfo(response.message || "A new OTP has been sent.");
    } catch (error) {
      setOtpError(
        getErrorMessage(error, "Failed to resend OTP. Please try again.")
      );
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    setOtpError(null);
    setOtpInfo(null);

    if (!/^\d{6}$/.test(otp.trim())) {
      setOtpError("Please enter a valid 6-digit OTP.");
      return;
    }

    setIsVerifyingOtp(true);
    try {
      await authService.verifyOtp({
        email: emailValue.trim(),
        otp: otp.trim(),
      });

      setIsEmailVerified(true);
      setOtpSent(false);
      setOtp("");
      setOtpInfo("Email verified successfully.");
    } catch (error) {
      setOtpError(
        getErrorMessage(error, "Invalid OTP. Please check and try again.")
      );
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleChangeEmail = () => {
    setIsEmailVerified(false);
    setOtpSent(false);
    setOtp("");
    setOtpError(null);
    setOtpInfo(null);
    setCooldown(0);
  };

  const onSubmit = async (data: SignupFormData) => {
    if (!isEmailVerified) {
      setServerError("Please verify your email before creating an account.");
      return;
    }

    setServerError(null);

    try {
      await authService.register({
        fullName: data.fullName,
        email: data.email,
        password: data.password,
      });

      navigate(ROUTES.LOGIN, {
        replace: true,
        state: { message: "Account created successfully. Please log in." },
      });
    } catch (error) {
      setServerError(
        getErrorMessage(error, "Registration failed. Please try again.")
      );
    }
  };

  const inputBaseClass =
    "w-full rounded-xl bg-slate-50/90 border border-slate-200/90 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 transition focus:bg-white focus:border-sky-500 focus:outline-none focus:ring-3 focus:ring-sky-500/15";

  return (
    <AuthLayout activePage="signup">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Sign Up
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Create your PeerPulse account and verify your email
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {/* Full Name */}
        <div>
          <label htmlFor="fullName" className="sr-only">
            Full Name
          </label>
          <input
            id="fullName"
            type="text"
            placeholder="Name"
            className={inputBaseClass}
            {...register("fullName")}
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-rose-600">
              {errors.fullName.message}
            </p>
          )}
        </div>

        {/* Email Address + Inline Verify Trigger */}
        <div>
          <label htmlFor="email" className="sr-only">
            Email Address
          </label>
          <div className="relative flex items-center">
            <input
              id="email"
              type="email"
              placeholder="Email Address"
              readOnly={isEmailVerified}
              className={`${inputBaseClass} ${
                isEmailVerified
                  ? "pr-32 bg-emerald-50/50 border-emerald-200 text-slate-700"
                  : emailValue.trim().length > 0 && !otpSent
                    ? "pr-28"
                    : ""
              }`}
              {...register("email", {
                onChange: () => {
                  if (otpSent) {
                    setOtpSent(false);
                    setOtp("");
                    setOtpError(null);
                    setOtpInfo(null);
                  }
                },
              })}
            />

            {emailValue.trim().length > 0 && !isEmailVerified && !otpSent && (
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={isSendingOtp}
                className="absolute right-2 inline-flex items-center gap-1 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-sky-600 disabled:opacity-60 transition cursor-pointer"
              >
                {isSendingOtp ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Sending
                  </>
                ) : (
                  "Verify Email"
                )}
              </button>
            )}

            {isEmailVerified && (
              <div className="absolute right-2.5 flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verified
                </span>
                <button
                  type="button"
                  onClick={handleChangeEmail}
                  className="text-[11px] font-medium text-slate-500 hover:text-sky-600 underline cursor-pointer"
                >
                  Change
                </button>
              </div>
            )}
          </div>

          {errors.email && (
            <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
          )}
          {otpInfo && !otpSent && (
            <p
              role="status"
              className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600"
            >
              <MailCheck className="h-3.5 w-3.5" />
              {otpInfo}
            </p>
          )}
          {otpError && !otpSent && (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {otpError}
            </p>
          )}
        </div>

        {/* Inline 6-Digit OTP Verification Box (Toggles only while verifying email) */}
        {otpSent && !isEmailVerified && (
          <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-sky-600" />
                  Verify your email address
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Enter the 6-digit code sent to{" "}
                  <span className="font-medium text-slate-700">{emailValue}</span>
                </p>
              </div>
            </div>

            <div className="flex justify-center pt-1">
              <OTPInput
                value={otp}
                onChange={(val) => {
                  setOtp(val);
                  if (otpError) setOtpError(null);
                }}
                numInputs={6}
                inputType="tel"
                shouldAutoFocus
                skipDefaultStyles
                containerStyle="flex items-center gap-1.5 sm:gap-2"
                renderInput={(props) => (
                  <input
                    {...props}
                    className="h-10 w-9 sm:h-11 sm:w-10 rounded-lg border border-slate-200 bg-white text-center text-sm font-bold text-slate-800 shadow-xs transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  />
                )}
              />
            </div>

            {otpInfo && (
              <p role="status" className="text-center text-[11px] text-sky-700">
                {otpInfo}
              </p>
            )}
            {otpError && (
              <p role="alert" className="text-center text-xs text-rose-600">
                {otpError}
              </p>
            )}

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={cooldown > 0 || isSendingOtp}
                className="text-xs font-medium text-sky-600 hover:text-sky-700 disabled:text-slate-400 transition cursor-pointer"
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
              </button>

              <button
                type="button"
                onClick={handleVerifyOtp}
                disabled={isVerifyingOtp || otp.length !== 6}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-sky-600 disabled:opacity-50 transition cursor-pointer"
              >
                {isVerifyingOtp ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  "Verify OTP"
                )}
              </button>
            </div>
          </div>
        )}

        {/* Password (Always Visible) */}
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
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-rose-600">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Confirm Password (Always Visible) */}
        <div>
          <label htmlFor="confirmPassword" className="sr-only">
            Confirm Password
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm Password"
              className={`${inputBaseClass} pr-10`}
              {...register("confirmPassword")}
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
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-rose-600">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        {/* Primary Submit Button (Always Visible) */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-gradient-to-r from-sky-500 to-blue-500 py-3 text-sm font-semibold text-white shadow-md shadow-sky-500/25 hover:from-sky-600 hover:to-blue-600 disabled:opacity-60 transition flex items-center justify-center gap-2 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating account...
            </>
          ) : (
            "Sign Up"
          )}
        </button>

        {/* Secondary Login Option */}
        <div className="pt-1 text-center space-y-3">
          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-slate-100" />
            <span className="bg-white px-3 text-xs text-slate-400">Or</span>
            <div className="w-full border-t border-slate-100" />
          </div>

          <Link
            to={ROUTES.LOGIN}
            className="block w-full rounded-xl bg-slate-50 border border-slate-200/80 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
          >
            Login
          </Link>
        </div>

        {/* Terms & Conditions Footer */}
        <div className="pt-1">
          <label
            htmlFor="termsAccepted"
            className="flex items-start gap-2.5 text-[11px] leading-relaxed text-slate-500 cursor-pointer select-none"
          >
            <input
              id="termsAccepted"
              type="checkbox"
              className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-sky-500 focus:ring-sky-500"
              {...register("termsAccepted")}
            />
            <span>
              By continuing, you agree to PeerPulse&apos;s{" "}
              <span className="font-medium text-slate-700 underline">
                terms &amp; conditions
              </span>{" "}
              &amp;{" "}
              <span className="font-medium text-slate-700 underline">
                privacy policy
              </span>
            </span>
          </label>
          {errors.termsAccepted && (
            <p className="mt-1 text-xs text-rose-600">
              {errors.termsAccepted.message}
            </p>
          )}
        </div>
      </form>
    </AuthLayout>
  );
};