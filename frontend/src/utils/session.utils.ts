import type { BaseSessionItem } from "../types/my-learnings.types";
import type { SkillListingCreatorInfo } from "../types/skill-listing.types";

export const getCancelledByLabel = (
  session: Pick<BaseSessionItem, "status" | "cancelledBy">,
  peer: Pick<SkillListingCreatorInfo, "fullName">,
  viewerRole?: "student" | "mentor",
): string | null => {
  if (session.status !== "cancelled") {
    return null;
  }

  if (!session.cancelledBy) {
    return "Cancelled";
  }

  if (viewerRole && session.cancelledBy === viewerRole) {
    return "Cancelled by You";
  }

  const roleText = session.cancelledBy === "mentor" ? "Mentor" : "Student";
  return `Cancelled by ${peer.fullName} (${roleText})`;
};
