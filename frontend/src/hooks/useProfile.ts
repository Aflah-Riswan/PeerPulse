import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import { userService } from "../services/user.service";
import { updateAuthUser } from "../store/auth.slice";
import { useAppDispatch } from "../store/hooks";
import type {
  UpdateUserProfilePayload,
  UserProfileDto,
} from "../types/user-profile.types";
import { getErrorMessage } from "../utils/error.utils";

export const useProfile = () => {
  const dispatch = useAppDispatch();
  const [profile, setProfile] = useState<UserProfileDto | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const loadProfile = useCallback(
    async (showLoader: boolean) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      if (showLoader) {
        setIsLoading(true);
        setError(null);
      }

      try {
        const response = await userService.getProfile(controller.signal);
        setProfile(response.user);
        setError(null);
        dispatch(
          updateAuthUser({
            fullName: response.user.fullName,
            avatarUrl: response.user.avatarUrl,
          }),
        );
      } catch (err) {
        if (axios.isCancel(err) || controller.signal.aborted) {
          return;
        }
        setError(getErrorMessage(err, "Failed to load profile"));
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [dispatch],
  );

  const refetch = useCallback(() => loadProfile(true), [loadProfile]);

  const updateProfile = useCallback(
    async (payload: UpdateUserProfilePayload): Promise<UserProfileDto> => {
      const response = await userService.updateProfile(payload);
      setProfile(response.user);
      dispatch(
        updateAuthUser({
          fullName: response.user.fullName,
          avatarUrl: response.user.avatarUrl,
        }),
      );
      return response.user;
    },
    [dispatch],
  );

  const uploadAvatar = useCallback(
    async (file: File): Promise<UserProfileDto> => {
      const response = await userService.uploadAvatar(file);
      setProfile(response.user);
      dispatch(
        updateAuthUser({
          fullName: response.user.fullName,
          avatarUrl: response.user.avatarUrl,
        }),
      );
      return response.user;
    },
    [dispatch],
  );

  const uploadCredentials = useCallback(
    async (files: File[]): Promise<UserProfileDto> => {
      const response = await userService.uploadCredentials(files);
      setProfile(response.user);
      return response.user;
    },
    [],
  );

  const deleteCredential = useCallback(
    async (credentialId: string): Promise<UserProfileDto> => {
      const response = await userService.deleteCredential(credentialId);
      setProfile(response.user);
      return response.user;
    },
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    abortControllerRef.current = controller;

    userService
      .getProfile(controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return;
        setProfile(response.user);
        setError(null);
        dispatch(
          updateAuthUser({
            fullName: response.user.fullName,
            avatarUrl: response.user.avatarUrl,
          }),
        );
      })
      .catch((err: unknown) => {
        if (axios.isCancel(err) || controller.signal.aborted) {
          return;
        }
        setError(getErrorMessage(err, "Failed to load profile"));
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [dispatch]);

  return { profile, isLoading, error, refetch, updateProfile ,  uploadAvatar,
    uploadCredentials,
    deleteCredential,};
};
