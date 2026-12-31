import { AppError } from "../../../errors/app.error.js";
import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { IGetSkillListingByIdUseCase } from "../../interfaces/use-cases/get-skill-listing-by-id.use-case.interface.js";
import type { SkillListingDetails } from "../../types/skill-listing.types.js";
import { addCreatorsToListings } from "./skill-listing-filter.helper.js";

export class GetSkillListingByIdUseCase implements IGetSkillListingByIdUseCase {
  constructor(
    private readonly skillListingRepository: ISkillListingRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway
  ) {}

  async execute(listingId: string): Promise<SkillListingDetails> {
    const listing = await this.skillListingRepository.findById(listingId);
    if (!listing || listing.status === "taken_down") {
      throw new AppError("Skill listing not found", 404);
    }

    const [listingWithCreator] = await addCreatorsToListings([listing], this.userDirectoryGateway);
    if (!listingWithCreator) {
      throw new AppError("Skill listing not found", 404);
    }

    return listingWithCreator;
  }
}
