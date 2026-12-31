import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { IReviewRepository } from "../../interfaces/repositories/review.repository.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { IGetMyPastSessionsUseCase } from "../../interfaces/use-cases/get-my-past-sessions.use-case.interface.js";
import type { GetMySessionsQuery, MySessionsListResult } from "../../types/my-learnings.types.js";
import { getStudentSessionsByFilter } from "./learning-session.helper.js";

export class GetMyPastSessionsUseCase implements IGetMyPastSessionsUseCase {
  constructor(
    private readonly sessionRepository: ISessionRepository,
    private readonly reviewRepository: IReviewRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway,
    private readonly skillListingRepository?: ISkillListingRepository
  ) {}

  async execute(query: GetMySessionsQuery): Promise<MySessionsListResult> {
    return getStudentSessionsByFilter(
      query,
      {
        status: { in: ["completed", "cancelled", "rejected", "disputed"] },
        dismissedByStudent: false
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
