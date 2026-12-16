import type { UserProfileDto } from "../../../types/user-profile.types";
import { AppreciationsSectionCard } from "./AppreciationsSectionCard";
import { ProfileCredentialsCard } from "./ProfileCredentialsCard";
import { ProfileHeroCard } from "./ProfileHeroCard";
import { ProMentorProgressCard } from "./ProMentorProgressCard";
import { VerifiedAiScoresCard } from "./VerifiedAiScoresCard";

interface PublicProfileViewProps {
  profile: UserProfileDto;
}

export const PublicProfileView = ({ profile }: PublicProfileViewProps) => {
  return (
    <div className="flex flex-col gap-6">
      <ProfileHeroCard profile={profile} />
<<<<<<< HEAD
=======
      <ProfileCredentialsCard
        credentials={profile.credentials}
        isVerifiedMentor={profile.isVerifiedMentor}
      />
>>>>>>> feature/s3-uploads-frontend
      <ProMentorProgressCard profile={profile} />
      <AppreciationsSectionCard profile={profile} />
      <VerifiedAiScoresCard profile={profile} />
    </div>
  );
};
