import { AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { useState } from "react";
import { AppLayout } from "../../components/layouts/AppLayout";
import { EditProfileView } from "../../components/profile/edit/EditProfileView";
import {
  ProfileModeBar,
  type ProfileViewMode,
} from "../../components/profile/ProfileModeBar";
import { PublicProfileView } from "../../components/profile/public/PublicProfileView";
import { useProfile } from "../../hooks/useProfile";

export const UserProfilePage = () => {
  const [mode, setMode] = useState<ProfileViewMode>("public");
  const {
    profile,
    isLoading,
    error,
    refetch,
    updateProfile,
    uploadAvatar,
    uploadCredentials,
    deleteCredential,
  } = useProfile();

  return (
    <AppLayout>
      {isLoading ? (
        <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center gap-2.5 text-sm font-medium text-slate-500">
            <Loader2 size={20} className="animate-spin text-indigo-500" />
            <span>Loading your profile...</span>
          </div>
        </div>
      ) : error || !profile ? (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-5 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-3 text-sm font-medium text-rose-700">
            <AlertCircle size={20} className="shrink-0 text-rose-600" />
            <span>{error ?? "Unable to load profile data."}</span>
          </div>
          <button
            type="button"
            onClick={() => void refetch()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700"
          >
            <RefreshCw size={14} />
            <span>Retry</span>
          </button>
        </div>
      ) : (
        <>
          <ProfileModeBar mode={mode} onChangeMode={setMode} />

          {mode === "public" ? (
            <PublicProfileView profile={profile} />
          ) : (
            <EditProfileView
              key={profile.id}
              profile={profile}
              onSave={updateProfile}
              onUploadAvatar={uploadAvatar}
              onUploadCredentials={uploadCredentials}
              onDeleteCredential={deleteCredential}
              onCancel={() => setMode("public")}
            />
          )}
        </>
      )}
    </AppLayout>
  );
};
