import type {
  CreateInstantSessionGrpcInput,
  GetSessionByIdGrpcInput,
  SessionGrpcSummaryDto
} from "../../types/session-grpc.types.js";

export interface ISessionGrpcService {
  createInstantSession(input: CreateInstantSessionGrpcInput): Promise<SessionGrpcSummaryDto>;
  getSessionById(input: GetSessionByIdGrpcInput): Promise<SessionGrpcSummaryDto>;
}
