import type { ISkillListingSearchGateway } from "../../interfaces/gateways/skill-listing-search.gateway.interface.js";
import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { ISkillCategoryRepository } from "../../interfaces/repositories/skill-category.repository.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { IUpdateMyRequestUseCase } from "../../interfaces/use-cases/update-my-request.use-case.interface.js";
import type { UpdateMyRequestInput } from "../../types/my-learnings.types.js";
import type { SkillListingDetails } from "../../types/skill-listing.types.js";
import { updateOwnListingByType } from "../skill-listings/manage-own-listing.helper.js";

export class UpdateMyRequestUseCase implements IUpdateMyRequestUseCase {
  constructor(
    private readonly skillListingRepository: ISkillListingRepository,
    private readonly skillCategoryRepository: ISkillCategoryRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway,
    private readonly skillListingSearchGateway?: ISkillListingSearchGateway,
    private readonly sessionRepository?: ISessionRepository
  ) {}

  async execute(input: UpdateMyRequestInput): Promise<SkillListingDetails> {
    return updateOwnListingByType(
      "learn",
      input,
      this.skillListingRepository,
      this.skillCategoryRepository,
      this.userDirectoryGateway,
      this.skillListingSearchGateway,
      this.sessionRepository
    );
  }
}
