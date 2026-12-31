import type { CallOptions, ChannelCredentials, Client, ServiceError } from "@grpc/grpc-js";
import type { UserProfileSummary } from "../../../application/types/user-directory.types.js";

export type GrpcUnaryMethod<TReq, TRes> = (
  req: TReq,
  options: CallOptions,
  callback: (err: ServiceError | null, res?: TRes) => void
) => void;

export interface UserGrpcClientStub extends Client {
  GetUserById: GrpcUnaryMethod<{ userId: string }, { user: UserProfileSummary }>;
  GetUsersBatch: GrpcUnaryMethod<{ userIds: string[] }, { users: UserProfileSummary[] }>;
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
