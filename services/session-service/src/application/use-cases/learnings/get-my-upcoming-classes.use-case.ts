import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { IReviewRepository } from "../../interfaces/repositories/review.repository.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { IGetMyUpcomingClassesUseCase } from "../../interfaces/use-cases/get-my-upcoming-classes.use-case.interface.js";
import type { GetMySessionsQuery, MySessionsListResult } from "../../types/my-learnings.types.js";
import { getStudentSessionsByFilter } from "./learning-session.helper.js";

export class GetMyUpcomingClassesUseCase implements IGetMyUpcomingClassesUseCase {
  constructor(
    private readonly sessionRepository: ISessionRepository,
    private readonly reviewRepository: IReviewRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway
  ) {}

  async execute(query: GetMySessionsQuery): Promise<MySessionsListResult> {
    return getStudentSessionsByFilter(
      query,
      {
        OR: [
          { status: { in: ["scheduled", "live"] } },
          { status: "pending", initiatedBy: "student" }
        ]
      },
      { scheduledDate: "asc" },
      false,
      this.sessionRepository,
      this.userDirectoryGateway,
      this.reviewRepository
    );
  }
}
