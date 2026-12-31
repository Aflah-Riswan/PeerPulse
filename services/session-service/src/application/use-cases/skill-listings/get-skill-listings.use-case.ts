import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { IGetSkillListingsUseCase } from "../../interfaces/use-cases/get-skill-listings.use-case.interface.js";
import type {
  GetSkillListingsInput,
  SkillListingListResult
} from "../../types/skill-listing.types.js";
import {
  addCreatorsToListings,
  buildListingFilter,
  getListingSort
} from "./skill-listing-filter.helper.js";

export class GetSkillListingsUseCase implements IGetSkillListingsUseCase {
  constructor(
    private readonly skillListingRepository: ISkillListingRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway
  ) {}

  async execute(input: GetSkillListingsInput): Promise<SkillListingListResult> {
    const filter = buildListingFilter(input);
    const sort = getListingSort(input.sortBy);

    const [pageResult, learnCount, teachCount] = await Promise.all([
      this.skillListingRepository.findPaginated(filter, input.page, input.limit, sort),
      this.skillListingRepository.count({ type: "learn", status: "open" }),
      this.skillListingRepository.count({ type: "teach", status: "open" })
    ]);

    const items = await addCreatorsToListings(pageResult.items, this.userDirectoryGateway);

    return {
      items,
      pagination: pageResult.pagination,
      counts: {
        learnCount,
        teachCount
      }
    };
  }
}
