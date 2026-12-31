import type { sendUnaryData, ServerUnaryCall } from "@grpc/grpc-js";
import type { ISessionGrpcService } from "../../../application/interfaces/use-cases/session-grpc.service.interface.js";
import type {
  CreateInstantSessionGrpcInput,
  GetSessionByIdGrpcInput,
  SessionGrpcSummaryDto
} from "../../../application/types/session-grpc.types.js";
import type { ISessionGrpcHandler } from "../interfaces/session-grpc-handler.interface.js";
import { toGrpcServiceError } from "../mappers/grpc-error.mapper.js";

export class SessionGrpcHandler implements ISessionGrpcHandler {
  constructor(private readonly sessionGrpcService: ISessionGrpcService) {}

  createInstantSession = async (
    call: ServerUnaryCall<CreateInstantSessionGrpcInput, { session: SessionGrpcSummaryDto }>,
    callback: sendUnaryData<{ session: SessionGrpcSummaryDto }>
  ): Promise<void> => {
    try {
      const session = await this.sessionGrpcService.createInstantSession({
        studentId: call.request.studentId ?? "",
        mentorId: call.request.mentorId ?? "",
        topic: call.request.topic ?? "",
        category: call.request.category ?? "",
        durationMinutes: call.request.durationMinutes || 60
      });
      callback(null, { session });
    } catch (error) {
      callback(toGrpcServiceError(error));
    }
  };

  getSessionById = async (
    call: ServerUnaryCall<GetSessionByIdGrpcInput, { session: SessionGrpcSummaryDto }>,
    callback: sendUnaryData<{ session: SessionGrpcSummaryDto }>
  ): Promise<void> => {
    try {
      const session = await this.sessionGrpcService.getSessionById({
        sessionId: call.request.sessionId ?? ""
      });
      callback(null, { session });
    } catch (error) {
      callback(toGrpcServiceError(error));
    }
  };
}
