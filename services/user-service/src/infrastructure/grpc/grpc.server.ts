import path from "path";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import { LoadedUserProto } from "../../types/grpc-user.types.js";
import { IGrpcServer } from "./interfaces/grpc-server.interface.js";
import { IUserGrpcHandler } from "./interfaces/user-grpc-handler.interface.js";

export class UserGrpcServer implements IGrpcServer {
  private readonly server: grpc.Server;

  constructor(
    private readonly port: number,
    private readonly handler: IUserGrpcHandler
  ) {
    this.server = new grpc.Server();
    const protoPath = path.resolve(process.cwd(), "proto/user.proto");
    const packageDefinition = protoLoader.loadSync(protoPath, {
      keepCase: false,
      longs: String,
      enums: String,
      defaults: true,
      oneofs: true
    });

    const loaded = grpc.loadPackageDefinition(packageDefinition) as unknown as LoadedUserProto;
    this.server.addService(loaded.user.UserGrpcService.service, {
      GetUserById: this.handler.getUserById,
      GetUsersBatch: this.handler.getUsersBatch,
      SearchUsers: this.handler.searchUsers,
      UpdateUserSessionStats: this.handler.updateUserSessionStats
    });
  }

  async start(): Promise<void> {
    await new Promise<void>((resolve, reject) => {
      this.server.bindAsync(
        `0.0.0.0:${this.port}`,
        grpc.ServerCredentials.createInsecure(),
        (err) => {
          if (err) {
            reject(err);
            return;
          }
          console.log(`User-service gRPC server listening on port ${this.port}`);
          resolve();
        }
      );
    });
  }

  async stop(): Promise<void> {
    await new Promise<void>((resolve) => {
      this.server.tryShutdown(() => resolve());
    });
  }
}
