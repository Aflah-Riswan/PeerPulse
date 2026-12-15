import type { UserProfileDto } from "../../../types/user-profile.types";
import { AppreciationsSectionCard } from "./AppreciationsSectionCard";
import { ProfileHeroCard } from "./ProfileHeroCard";
import { ProMentorProgressCard } from "./ProMentorProgressCard";
import { VerifiedAiScoresCard } from "./VerifiedAiScoresCard";

interface PublicProfileViewProps {
  profile: UserProfileDto;
  onEditClick: () => void;
}

export const PublicProfileView = ({
  profile,
  onEditClick,
}: PublicProfileViewProps) => {
  return (
    <div className="flex flex-col gap-6">
      <ProfileHeroCard profile={profile} onEditClick={onEditClick} />
      <ProMentorProgressCard profile={profile} />
      <AppreciationsSectionCard profile={profile} />
      <VerifiedAiScoresCard profile={profile} />
    </div>
  );
};
