import type { ISkillListingSearchGateway } from "../../interfaces/gateways/skill-listing-search.gateway.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { IDeleteMyRequestUseCase } from "../../interfaces/use-cases/delete-my-request.use-case.interface.js";
import type {
  DeleteMyRequestInput,
  DeleteMyRequestResult
} from "../../types/my-learnings.types.js";
import { deleteOwnListingByType } from "../skill-listings/manage-own-listing.helper.js";

export class DeleteMyRequestUseCase implements IDeleteMyRequestUseCase {
  constructor(
    private readonly skillListingRepository: ISkillListingRepository,
    private readonly skillListingSearchGateway?: ISkillListingSearchGateway,
    private readonly sessionRepository?: ISessionRepository
  ) {}

  async execute(input: DeleteMyRequestInput): Promise<DeleteMyRequestResult> {
    return deleteOwnListingByType(
      "learn",
      input.listingId,
      input.userId,
      this.skillListingRepository,
      this.skillListingSearchGateway,
      this.sessionRepository
    );
  }
}
