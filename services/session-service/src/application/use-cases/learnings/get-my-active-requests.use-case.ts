import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { IGetMyActiveRequestsUseCase } from "../../interfaces/use-cases/get-my-active-requests.use-case.interface.js";
import type { GetMyRequestsQuery, MyRequestsListResult } from "../../types/my-learnings.types.js";
import { getOwnListingsByType } from "../skill-listings/manage-own-listing.helper.js";

export class GetMyActiveRequestsUseCase implements IGetMyActiveRequestsUseCase {
  constructor(
    private readonly skillListingRepository: ISkillListingRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway
  ) {}

  async execute(query: GetMyRequestsQuery): Promise<MyRequestsListResult> {
    return getOwnListingsByType(
      query.userId,
      "learn",
      query.status,
      query.page,
      query.limit,
      this.skillListingRepository,
      this.userDirectoryGateway
    );
  }
}
