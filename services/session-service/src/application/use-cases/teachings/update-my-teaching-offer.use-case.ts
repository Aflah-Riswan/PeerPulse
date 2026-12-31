import type { ISkillListingSearchGateway } from "../../interfaces/gateways/skill-listing-search.gateway.interface.js";
import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { ISkillCategoryRepository } from "../../interfaces/repositories/skill-category.repository.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { IUpdateMyTeachingOfferUseCase } from "../../interfaces/use-cases/update-my-teaching-offer.use-case.interface.js";
import type { UpdateMyOfferInput } from "../../types/my-teachings.types.js";
import type { SkillListingDetails } from "../../types/skill-listing.types.js";
import { updateOwnListingByType } from "../skill-listings/manage-own-listing.helper.js";

export class UpdateMyTeachingOfferUseCase implements IUpdateMyTeachingOfferUseCase {
  constructor(
    private readonly skillListingRepository: ISkillListingRepository,
    private readonly skillCategoryRepository: ISkillCategoryRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway,
    private readonly skillListingSearchGateway?: ISkillListingSearchGateway,
    private readonly sessionRepository?: ISessionRepository
  ) {}

  async execute(input: UpdateMyOfferInput): Promise<SkillListingDetails> {
    return updateOwnListingByType(
      "teach",
      input,
      this.skillListingRepository,
      this.skillCategoryRepository,
      this.userDirectoryGateway,
      this.skillListingSearchGateway,
      this.sessionRepository
    );
  }
}
