import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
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
    private readonly userDirectoryGateway: IUserDirectoryGateway
  ) {}

  async execute(input: CreateSkillListingInput): Promise<SkillListingDetails> {
    return createSkillListingWithCreator(
      "teach",
      input,
      this.skillListingRepository,
      this.userDirectoryGateway
    );
  }
}
