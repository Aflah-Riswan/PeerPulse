import { AppError } from "../../../errors/app.error.js";
import type { IDisputeRepository } from "../../interfaces/repositories/dispute.repository.interface.js";
import type { ISessionRepository } from "../../interfaces/repositories/session.repository.interface.js";
import type { ITransactionRunner } from "../../interfaces/repositories/transaction-runner.interface.js";
import type { IReportSessionAbuseUseCase } from "../../interfaces/use-cases/report-session-abuse.use-case.interface.js";
import type {
  ReportSessionAbuseInput,
  SessionDisputeDetails
} from "../../types/session-booking.types.js";

export class ReportSessionAbuseUseCase implements IReportSessionAbuseUseCase {
  constructor(
    private readonly sessionRepository: ISessionRepository,
    private readonly disputeRepository: IDisputeRepository,
    private readonly transactionRunner: ITransactionRunner
  ) {}

  async execute(input: ReportSessionAbuseInput): Promise<SessionDisputeDetails> {
    const existing = await this.sessionRepository.findById(input.sessionId);
    if (!existing) {
      throw new AppError("Session not found", 404);
    }

    if (existing.studentId !== input.userId && existing.mentorId !== input.userId) {
      throw new AppError("You do not have permission to report this session", 403);
    }

    if (existing.status === "pending" || existing.status === "rejected") {
      throw new AppError(
        "Only scheduled, live, completed, or cancelled sessions can be reported",
        400
      );
    }

    const existingReport = await this.disputeRepository.findBySessionIdAndComplainant(
      existing.id,
      input.userId
    );
    if (existingReport) {
      throw new AppError("You have already submitted an abuse report for this session", 409);
    }

    const accusedId = existing.studentId === input.userId ? existing.mentorId : existing.studentId;
    const reason = input.reason.trim();
    const complaintDescription = input.complaintDescription.trim();

    const created = await this.transactionRunner.run(async (tx) => {
      const dispute = await this.disputeRepository.create(
        {
          sessionId: existing.id,
          complainedBy: input.userId,
          accusedId,
          disputedAmountInr: existing.feeAmountInr,
          reason,
          complaintDescription,
          status: "open"
        },
        tx
      );

      if (existing.escrowStatus === "held") {
        await this.sessionRepository.updateById(
          existing.id,
          { status: "disputed", escrowStatus: "disputed" },
          tx
        );
      }

      return dispute;
    });

    return {
      id: created.id,
      sessionId: created.sessionId,
      complainedBy: created.complainedBy,
      accusedId: created.accusedId,
      disputedAmountInr: created.disputedAmountInr,
      reason: created.reason,
      complaintDescription: created.complaintDescription,
      status: created.status,
      createdAt: created.createdAt
    };
  }
}
