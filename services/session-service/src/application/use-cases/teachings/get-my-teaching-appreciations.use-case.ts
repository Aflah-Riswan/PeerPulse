import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { IReviewRepository } from "../../interfaces/repositories/review.repository.interface.js";
import type { IGetMyTeachingAppreciationsUseCase } from "../../interfaces/use-cases/get-my-teaching-appreciations.use-case.interface.js";
import { toAppreciationWithStudent } from "../../mappers/teaching-session.mapper.js";
import type {
  GetAppreciationsQuery,
  TeachingAppreciationsListResult
} from "../../types/my-teachings.types.js";
import type { UserProfileSummary } from "../../types/user-directory.types.js";

export class GetMyTeachingAppreciationsUseCase implements IGetMyTeachingAppreciationsUseCase {
  constructor(
    private readonly reviewRepository: IReviewRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway
  ) {}

  async execute(query: GetAppreciationsQuery): Promise<TeachingAppreciationsListResult> {
    const result = await this.reviewRepository.findPaginated(
      { mentorId: query.userId, reviewerRole: "student" },
      query.page,
      query.limit,
      { createdAt: "desc" }
    );

    if (result.items.length === 0) {
      return { items: [], pagination: result.pagination };
    }

    const studentIds = Array.from(new Set(result.items.map((item) => item.studentId)));
    const students = await this.userDirectoryGateway.getUsersBatch(studentIds);
    const studentById = new Map<string, UserProfileSummary>(
      students.map((student) => [student.id, student])
    );

    return {
      items: result.items.map((review) => toAppreciationWithStudent(review, studentById)),
      pagination: result.pagination
    };
  }
}
