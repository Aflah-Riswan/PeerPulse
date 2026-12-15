import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Loader2,
  LockKeyhole,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { userService } from "../../../services/user.service";
import type { AuthProvider } from "../../../types/user-profile.types";
import { getErrorMessage } from "../../../utils/error.utils";
import {
  changePasswordSchema,
  type ChangePasswordFormData,
} from "../../../validators/profile.validators";

interface ChangePasswordSectionProps {
  authProvider: AuthProvider;
}

export const ChangePasswordSection = ({
  authProvider,
}: ChangePasswordSectionProps) => {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  if (authProvider !== "local") {
    return (
      <section className="flex flex-col gap-3 rounded-[20px] border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
        <div className="flex items-center gap-2.5">
          <LockKeyhole size={20} className="text-indigo-500" />
          <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
            Change Password
          </h2>
        </div>
        <p className="inline-flex items-center gap-2 text-sm text-slate-500">
          <Info size={16} className="shrink-0 text-indigo-500" />
          You signed in with Google. Password changes are managed through your
          Google account.
        </p>
      </section>
    );
  }

  const onSubmit = async (values: ChangePasswordFormData) => {
    setError(null);
    setSuccess(null);
    try {
      const response = await userService.changePassword(values);
      reset();
      setSuccess(response.message || "Password updated successfully.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update password"));
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(onSubmit)(e)}
      className="flex flex-col gap-5 rounded-[20px] border border-slate-200 bg-white p-5 shadow-xs sm:p-7"
    >
      <div className="border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <LockKeyhole size={20} className="text-indigo-500" />
          <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
            Change Password
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          Enter your current password to set a new strong password.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          <AlertCircle size={18} className="shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
        >
          <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
          <span>{success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="inputCurrentPassword"
            className="text-sm font-semibold text-slate-700"
          >
            Current Password
          </label>
          <div className="relative flex items-center">
            <input
              id="inputCurrentPassword"
              type={showCurrent ? "text" : "password"}
              {...register("currentPassword")}
              placeholder="Enter current password"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-10 pl-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-3 focus:ring-indigo-500/15"
            />
            <button
              type="button"
              onClick={() => setShowCurrent((prev) => !prev)}
              aria-label="Toggle current password visibility"
              className="absolute right-3 cursor-pointer text-slate-400 hover:text-slate-700"
            >
              {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.currentPassword && (
            <p className="text-xs font-medium text-rose-600">
              {errors.currentPassword.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="inputNewPassword"
            className="text-sm font-semibold text-slate-700"
          >
            New Password
          </label>
          <div className="relative flex items-center">
            <input
              id="inputNewPassword"
              type={showNew ? "text" : "password"}
              {...register("newPassword")}
              placeholder="Min 8 chars, upper, lower, number"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-10 pl-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-3 focus:ring-indigo-500/15"
            />
            <button
              type="button"
              onClick={() => setShowNew((prev) => !prev)}
              aria-label="Toggle new password visibility"
              className="absolute right-3 cursor-pointer text-slate-400 hover:text-slate-700"
            >
              {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.newPassword && (
            <p className="text-xs font-medium text-rose-600">
              {errors.newPassword.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5 md:col-span-2">
          <label
            htmlFor="inputConfirmPassword"
            className="text-sm font-semibold text-slate-700"
          >
            Confirm New Password
          </label>
          <div className="relative flex items-center">
            <input
              id="inputConfirmPassword"
              type={showConfirm ? "text" : "password"}
              {...register("confirmPassword")}
              placeholder="Re-enter new password"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-10 pl-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-3 focus:ring-indigo-500/15"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label="Toggle confirm password visibility"
              className="absolute right-3 cursor-pointer text-slate-400 hover:text-slate-700"
            >
              {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="text-xs font-medium text-rose-600">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>
      </div>

      <div className="flex justify-end border-t border-slate-100 pt-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={15} className="animate-spin" />
              <span>Updating...</span>
            </>
          ) : (
            <span>Update Password</span>
          )}
        </button>
      </div>
    </form>
  );
};