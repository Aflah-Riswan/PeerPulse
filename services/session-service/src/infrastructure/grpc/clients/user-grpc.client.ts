import path from "path";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import type { IUserDirectoryGateway } from "../../../application/interfaces/gateways/user-directory.gateway.interface.js";
import type {
  UpdateUserSessionStatsParams,
  UserProfileSummary
} from "../../../application/types/user-directory.types.js";
import { AppError } from "../../../errors/app.error.js";
import type {
  GrpcUnaryMethod,
  LoadedUserClientProto,
  UserGrpcClientStub
} from "../types/grpc.types.js";

export class UserGrpcClient implements IUserDirectoryGateway {
  private readonly client: UserGrpcClientStub;

  constructor(
    targetUrl: string,
    private readonly timeoutMs: number
  ) {
    const protoPath = path.resolve(process.cwd(), "proto/user.proto");
    const packageDefinition = protoLoader.loadSync(protoPath, {
      keepCase: false,
      longs: String,
      enums: String,
      defaults: true,
      oneofs: true
    });
    const loaded = grpc.loadPackageDefinition(
      packageDefinition
    ) as unknown as LoadedUserClientProto;
    this.client = new loaded.user.UserGrpcService(targetUrl, grpc.credentials.createInsecure(), {
      "grpc.enable_http_proxy": 0
    });
  }

  private callUnary<TReq, TRes>(method: GrpcUnaryMethod<TReq, TRes>, request: TReq): Promise<TRes> {
    const deadline = new Date(Date.now() + this.timeoutMs);
    return new Promise<TRes>((resolve, reject) => {
      method.call(this.client, request, { deadline }, (err, res) => {
        if (err) {
          if (err.code === grpc.status.NOT_FOUND) {
            reject(new AppError(err.details || "User not found", 404));
            return;
          }
          if (err.code === grpc.status.INVALID_ARGUMENT) {
            reject(new AppError(err.details || "Invalid user request", 400));
            return;
          }
          reject(new AppError("User service is unavailable", 503));
          return;
        }
        if (!res) {
          reject(new AppError("Empty response from user service", 502));
          return;
        }
        resolve(res);
      });
    });
  }

  async getUserById(userId: string): Promise<UserProfileSummary> {
    const res = await this.callUnary(this.client.GetUserById, { userId });
    return res.user;
  }

  async getUsersBatch(userIds: string[]): Promise<UserProfileSummary[]> {
    if (userIds.length === 0) return [];
    const res = await this.callUnary(this.client.GetUsersBatch, { userIds });
    return res.users ?? [];
  }

  async updateUserSessionStats(params: UpdateUserSessionStatsParams): Promise<UserProfileSummary> {
    const res = await this.callUnary(this.client.UpdateUserSessionStats, params);
    return res.user;
  }

  close(): void {
    this.client.close();
  }
}
