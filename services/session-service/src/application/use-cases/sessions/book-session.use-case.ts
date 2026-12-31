import type { IUserDirectoryGateway } from "../../interfaces/gateways/user-directory.gateway.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { ISkillListingRepository } from "../../interfaces/repositories/skill-listing.repository.interface.js";
import type { IBookSessionUseCase } from "../../interfaces/use-cases/book-session.use-case.interface.js";
import type {
  BookSessionInput,
  SessionProposalDetails
} from "../../types/session-booking.types.js";
import { createListingProposalSession } from "./session-schedule.helper.js";

export class BookSessionUseCase implements IBookSessionUseCase {
  constructor(
    private readonly skillListingRepository: ISkillListingRepository,
    private readonly sessionRepository: ISessionRepository,
    private readonly userDirectoryGateway: IUserDirectoryGateway
  ) {}

  async execute(input: BookSessionInput): Promise<SessionProposalDetails> {
    return createListingProposalSession(
      {
        expectedListingType: "teach",
        listingId: input.listingId,
        actorUserId: input.studentId,
        scheduledDate: input.scheduledDate,
        timeSlot: input.timeSlot,
        startTime: input.startTime,
        durationMinutes: input.durationMinutes,
        studentNote: input.studentNote ?? "",
        sessionNotes: ""
      },
      this.skillListingRepository,
      this.sessionRepository,
      this.userDirectoryGateway
    );
  }
}
