import { useCallback, useState } from "react";
import { adminService } from "../services/admin.service";
import type { AdminUser, AdminUserDetails } from "../types/admin.types";
import type {
  ApplyModerationPayload,
  ModerationAction,
} from "../types/moderation.types";
import { getErrorMessage } from "../utils/error.utils";

interface ModerationTarget {
  user: AdminUser;
  action: ModerationAction;
}

export const useUserModeration = (
  onSuccess?: (updatedUser: AdminUserDetails) => void,
) => {
  const [target, setTarget] = useState<ModerationTarget | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestModeration = useCallback(
    (user: AdminUser, action: ModerationAction) => {
      setError(null);
      setTarget({ user, action });
    },
    [],
  );

  const closeModal = useCallback(() => {
    if (isSubmitting) return;
    setTarget(null);
    setError(null);
  }, [isSubmitting]);

  const confirmModeration = useCallback(
    async (payload: ApplyModerationPayload) => {
      if (!target) return;
      setIsSubmitting(true);
      setError(null);

      try {
        const updated = await adminService.applyModerationAction(
          target.user.id,
          payload,
        );
        setTarget(null);
        onSuccess?.(updated);
      } catch (err: unknown) {
        setError(getErrorMessage(err, "Failed to apply moderation action."));
      } finally {
        setIsSubmitting(false);
      }
    },
    [target, onSuccess],
  );

  return {
    target,
    isSubmitting,
    error,
    requestModeration,
    closeModal,
    confirmModeration,
  };
};