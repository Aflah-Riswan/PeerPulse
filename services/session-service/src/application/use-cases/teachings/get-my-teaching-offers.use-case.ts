import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { IGetMyTeachingOffersUseCase } from "../../interfaces/use-cases/get-my-teaching-offers.use-case.interface.js";
import type { GetMyOffersQuery, MyOffersListResult } from "../../types/my-teachings.types.js";
import { getOwnListingsByType } from "../skill-listings/manage-own-listing.helper.js";

export class GetMyTeachingOffersUseCase implements IGetMyTeachingOffersUseCase {
  constructor(
    private readonly skillListingRepository: ISkillListingRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway
  ) {}

  async execute(query: GetMyOffersQuery): Promise<MyOffersListResult> {
    return getOwnListingsByType(
      query.userId,
      "teach",
      query.status,
      query.page,
      query.limit,
      this.skillListingRepository,
      this.userDirectoryGateway
    );
  }
}
