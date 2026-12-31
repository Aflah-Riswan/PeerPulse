import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { IDeleteMyTeachingOfferUseCase } from "../../interfaces/use-cases/delete-my-teaching-offer.use-case.interface.js";
import type { DeleteMyOfferInput, DeleteMyOfferResult } from "../../types/my-teachings.types.js";
import { deleteOwnListingByType } from "../skill-listings/manage-own-listing.helper.js";

export class DeleteMyTeachingOfferUseCase implements IDeleteMyTeachingOfferUseCase {
  constructor(private readonly skillListingRepository: ISkillListingRepository) {}

  async execute(input: DeleteMyOfferInput): Promise<DeleteMyOfferResult> {
    return deleteOwnListingByType(
      "teach",
      input.listingId,
      input.userId,
      this.skillListingRepository
    );
  }
}
