import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type {
  UpdateUserProfilePayload,
  UserProfileDto,
} from "../../../types/user-profile.types";
import { getErrorMessage } from "../../../utils/error.utils";
import {
  updateProfileSchema,
  type UpdateProfileFormData,
} from "../../../validators/profile.validators";
import { BasicInfoSection } from "./BasicInfoSection";
import { ProfileSaveDock } from "./ProfileSaveDock";
import { SecurityVerificationSection } from "./SecurityVerificationSection";
import { ChangePasswordSection } from "./ChangePasswordSection";

interface EditProfileViewProps {
  profile: UserProfileDto;
  onSave: (payload: UpdateUserProfilePayload) => Promise<UserProfileDto>;
  onUploadAvatar: (file: File) => Promise<UserProfileDto>;
  onUploadCredentials: (files: File[]) => Promise<UserProfileDto>;
  onDeleteCredential: (credentialId: string) => Promise<UserProfileDto>;
  onCancel: () => void;
}

const toFormValues = (profile: UserProfileDto): UpdateProfileFormData => ({
  fullName: profile.fullName,
  avatarUrl: profile.avatarUrl,
  tagline: profile.tagline,
  bio: profile.bio,
  highlightedSkills: profile.highlightedSkills ?? [],
  preferredLanguage: profile.preferredLanguage,
  preferences: {
    theme: profile.preferences.theme,
  },
});

export const EditProfileView = ({
  profile,
  onSave,
  onUploadAvatar,
  onUploadCredentials,
  onDeleteCredential,
  onCancel,
}: EditProfileViewProps) => {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isUploadingCredentials, setIsUploadingCredentials] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<UpdateProfileFormData>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: toFormValues(profile),
  });

  const clearFeedback = () => {
    if (submitSuccess) setSubmitSuccess(null);
    if (submitError) setSubmitError(null);
  };

  const handleReset = () => {
    reset(toFormValues(profile));
    setSubmitError(null);
    setSubmitSuccess(null);
  };

  const handleUploadAvatar = async (file: File) => {
    clearFeedback();
    setIsUploadingAvatar(true);
    try {
      const updated = await onUploadAvatar(file);
      setValue("avatarUrl", updated.avatarUrl, { shouldDirty: false });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleUploadCredentials = async (files: File[]) => {
    setIsUploadingCredentials(true);
    try {
      await onUploadCredentials(files);
    } finally {
      setIsUploadingCredentials(false);
    }
  };

  const handleDeleteCredential = async (credentialId: string) => {
    await onDeleteCredential(credentialId);
  };

  const onSubmit = async (values: UpdateProfileFormData) => {
    setSubmitError(null);
    setSubmitSuccess(null);

    try {
      const updated = await onSave({
        fullName: values.fullName,
        avatarUrl: values.avatarUrl,
        tagline: values.tagline,
        bio: values.bio,
        highlightedSkills: values.highlightedSkills,
        preferredLanguage: values.preferredLanguage,
        preferences: {
          theme: values.preferences.theme,
        },
      });
      reset(toFormValues(updated));
      setSubmitSuccess("Profile updated successfully.");
    } catch (err) {
      setSubmitError(getErrorMessage(err, "Failed to update profile"));
    }
  };

  return (
    <div className="flex flex-col gap-6">
    <form
      onSubmit={(e) => void handleSubmit(onSubmit)(e)}
      className="flex flex-col gap-6"
    >
      {submitError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          <AlertCircle size={18} className="shrink-0 text-rose-600" />
          <span>{submitError}</span>
        </div>
      )}

      {submitSuccess && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
        >
          <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
          <span>{submitSuccess}</span>
        </div>
      )}

      <BasicInfoSection
        register={register}
        errors={errors}
        control={control}
        setValue={setValue}
        initialLanguage={profile.preferredLanguage}
        onFieldInteract={clearFeedback}
        onUploadAvatar={handleUploadAvatar}
        isUploadingAvatar={isUploadingAvatar}
      />

      <ProfileSaveDock
        isDirty={isDirty}
        isSubmitting={isSubmitting}
        onCancel={onCancel}
        onReset={handleReset}
      />
    </form>

    <ChangePasswordSection authProvider={profile.authProvider} />

    <SecurityVerificationSection
      credentials={profile.credentials}
      isVerifiedMentor={profile.isVerifiedMentor}
      onUploadCredentials={handleUploadCredentials}
      onDeleteCredential={handleDeleteCredential}
      isUploadingCredentials={isUploadingCredentials}
    />
    </div>
  );
};
