import type { Prisma } from "@prisma/client";
import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { IGetMyActiveRequestsUseCase } from "../../interfaces/use-cases/get-my-active-requests.use-case.interface.js";
import type { GetMyRequestsQuery, MyRequestsListResult } from "../../types/my-learnings.types.js";
import { addCreatorsToListings } from "../skill-listings/skill-listing-filter.helper.js";

export class GetMyActiveRequestsUseCase implements IGetMyActiveRequestsUseCase {
  constructor(
    private readonly skillListingRepository: ISkillListingRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway
  ) {}

  async execute(query: GetMyRequestsQuery): Promise<MyRequestsListResult> {
    const filter: Prisma.SkillListingWhereInput = {
      userId: query.userId,
      type: "learn",
      status: query.status ? query.status : { in: ["open", "closed"] }
    };

    const result = await this.skillListingRepository.findPaginated(
      filter,
      query.page,
      query.limit,
      {
        createdAt: "desc"
      }
    );
    const items = await addCreatorsToListings(result.items, this.userDirectoryGateway);

    return {
      items,
      pagination: result.pagination
    };
  }
}
