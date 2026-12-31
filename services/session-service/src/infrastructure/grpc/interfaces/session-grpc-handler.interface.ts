import type { sendUnaryData, ServerUnaryCall } from "@grpc/grpc-js";
import type {
  CreateInstantSessionGrpcInput,
  GetSessionByIdGrpcInput,
  SessionGrpcSummaryDto
} from "../../../application/types/session-grpc.types.js";

export interface ISessionGrpcHandler {
  createInstantSession(
    call: ServerUnaryCall<CreateInstantSessionGrpcInput, { session: SessionGrpcSummaryDto }>,
    callback: sendUnaryData<{ session: SessionGrpcSummaryDto }>
  ): Promise<void>;

  getSessionById(
    call: ServerUnaryCall<GetSessionByIdGrpcInput, { session: SessionGrpcSummaryDto }>,
    callback: sendUnaryData<{ session: SessionGrpcSummaryDto }>
  ): Promise<void>;
}
