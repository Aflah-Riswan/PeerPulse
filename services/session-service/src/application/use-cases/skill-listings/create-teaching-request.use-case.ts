import type { ISkillListingSearchGateway } from "../../interfaces/gateways/skill-listing-search.gateway.interface.js";
import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { ISkillCategoryRepository } from "../../interfaces/repositories/skill-category.repository.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { ICreateTeachingRequestUseCase } from "../../interfaces/use-cases/create-teaching-request.use-case.interface.js";
import type {
  CreateSkillListingInput,
  SkillListingDetails
} from "../../types/skill-listing.types.js";
import { createSkillListingWithCreator } from "./create-skill-listing.helper.js";

export class CreateTeachingRequestUseCase implements ICreateTeachingRequestUseCase {
  constructor(
    private readonly skillListingRepository: ISkillListingRepository,
    private readonly skillCategoryRepository: ISkillCategoryRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway,
    private readonly skillListingSearchGateway?: ISkillListingSearchGateway
  ) {}

  async execute(input: CreateSkillListingInput): Promise<SkillListingDetails> {
    return createSkillListingWithCreator(
      "teach",
      input,
      this.skillListingRepository,
      this.skillCategoryRepository,
      this.userDirectoryGateway,
      this.skillListingSearchGateway
    );
  }
}
