import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { IOfferToTeachUseCase } from "../../interfaces/use-cases/offer-to-teach.use-case.interface.js";
import type { OfferTeachInput, SessionProposalDetails } from "../../types/session-booking.types.js";
import { createListingProposalSession } from "./session-schedule.helper.js";

export class OfferToTeachUseCase implements IOfferToTeachUseCase {
  constructor(
    private readonly skillListingRepository: ISkillListingRepository,
    private readonly sessionRepository: ISessionRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway
  ) {}

  async execute(input: OfferTeachInput): Promise<SessionProposalDetails> {
    return createListingProposalSession(
      {
        expectedListingType: "learn",
        listingId: input.listingId,
        actorUserId: input.mentorId,
        scheduledDate: input.scheduledDate,
        timeSlot: input.timeSlot,
        startTime: input.startTime,
        durationMinutes: input.durationMinutes,
        studentNote: "",
        sessionNotes: input.note ?? ""
      },
      this.skillListingRepository,
      this.sessionRepository,
      this.userDirectoryGateway
    );
  }
}
