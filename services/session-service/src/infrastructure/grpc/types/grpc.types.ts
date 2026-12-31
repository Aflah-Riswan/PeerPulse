import type {
  CallOptions,
  ChannelCredentials,
  Client,
  ServiceDefinition,
  ServiceError
} from "@grpc/grpc-js";
import type {
  UpdateUserStatsPayload,
  UserProfileSummary
} from "../../../application/types/user-directory.types.js";

export type GrpcUnaryMethod<TReq, TRes> = (
  req: TReq,
  options: CallOptions,
  callback: (err: ServiceError | null, res?: TRes) => void
) => void;

export interface UserGrpcClientStub extends Client {
  GetUserById: GrpcUnaryMethod<{ userId: string }, { user: UserProfileSummary }>;
  GetUsersBatch: GrpcUnaryMethod<{ userIds: string[] }, { users: UserProfileSummary[] }>;
  UpdateUserSessionStats: GrpcUnaryMethod<
    UpdateUserStatsPayload,
    { success: boolean; user: UserProfileSummary }
  >;
}

export interface LoadedUserClientProto {
  user: {
    UserGrpcService: new (
      address: string,
      credentials: ChannelCredentials,
      options?: Record<string, unknown>
    ) => UserGrpcClientStub;
  };
}

export interface LoadedSessionProto {
  session: {
    SessionGrpcService: {
      service: ServiceDefinition;
    };
  };
}
