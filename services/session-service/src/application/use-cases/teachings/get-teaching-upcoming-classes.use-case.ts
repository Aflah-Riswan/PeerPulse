import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { IReviewRepository } from "../../interfaces/repositories/review.repository.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { IGetTeachingUpcomingClassesUseCase } from "../../interfaces/use-cases/get-teaching-upcoming-classes.use-case.interface.js";
import type {
  GetTeachingSessionsQuery,
  TeachingSessionsListResult
} from "../../types/my-teachings.types.js";
import { getMentorSessionsByStatuses } from "./teaching-session.helper.js";

export class GetTeachingUpcomingClassesUseCase implements IGetTeachingUpcomingClassesUseCase {
  constructor(
    private readonly sessionRepository: ISessionRepository,
    private readonly reviewRepository: IReviewRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway
  ) {}

  async execute(query: GetTeachingSessionsQuery): Promise<TeachingSessionsListResult> {
    return getMentorSessionsByStatuses(
      query,
      ["scheduled", "live"],
      { scheduledDate: "asc" },
      false,
      this.sessionRepository,
      this.userDirectoryGateway,
      this.reviewRepository
    );
  }
}
