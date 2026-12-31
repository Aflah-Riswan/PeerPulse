import type { ISkillListingSearchGateway } from "../../interfaces/gateways/skill-listing-search.gateway.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { IDeleteMyTeachingOfferUseCase } from "../../interfaces/use-cases/delete-my-teaching-offer.use-case.interface.js";
import type { DeleteMyOfferInput, DeleteMyOfferResult } from "../../types/my-teachings.types.js";
import { deleteOwnListingByType } from "../skill-listings/manage-own-listing.helper.js";

export class DeleteMyTeachingOfferUseCase implements IDeleteMyTeachingOfferUseCase {
  constructor(
    private readonly skillListingRepository: ISkillListingRepository,
    private readonly skillListingSearchGateway?: ISkillListingSearchGateway,
    private readonly sessionRepository?: ISessionRepository
  ) {}

  async execute(input: DeleteMyOfferInput): Promise<DeleteMyOfferResult> {
    return deleteOwnListingByType(
      "teach",
      input.listingId,
      input.userId,
      this.skillListingRepository,
      this.skillListingSearchGateway,
      this.sessionRepository
    );
  }
}
