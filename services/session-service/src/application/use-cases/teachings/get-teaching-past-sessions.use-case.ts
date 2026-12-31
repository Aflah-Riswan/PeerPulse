import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { IReviewRepository } from "../../interfaces/repositories/review.repository.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { IGetTeachingPastSessionsUseCase } from "../../interfaces/use-cases/get-teaching-past-sessions.use-case.interface.js";
import type {
  GetTeachingSessionsQuery,
  TeachingSessionsListResult
} from "../../types/my-teachings.types.js";
import { getMentorSessionsByFilter } from "./teaching-session.helper.js";

export class GetTeachingPastSessionsUseCase implements IGetTeachingPastSessionsUseCase {
  constructor(
    private readonly sessionRepository: ISessionRepository,
    private readonly reviewRepository: IReviewRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway,
    private readonly skillListingRepository?: ISkillListingRepository
  ) {}

  async execute(query: GetTeachingSessionsQuery): Promise<TeachingSessionsListResult> {
    return getMentorSessionsByFilter(
      query,
      {
        status: { in: ["completed", "cancelled", "rejected", "disputed"] },
        dismissedByMentor: false
      },
      { createdAt: "desc" },
      true,
      this.sessionRepository,
      this.userDirectoryGateway,
      this.reviewRepository,
      this.skillListingRepository
    );
  }
}
