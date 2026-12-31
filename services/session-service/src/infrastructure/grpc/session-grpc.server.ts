import path from "path";
import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import type { IGrpcServer } from "./interfaces/grpc-server.interface.js";
import type { ISessionGrpcHandler } from "./interfaces/session-grpc-handler.interface.js";
import type { LoadedSessionProto } from "./types/grpc.types.js";

export class SessionGrpcServer implements IGrpcServer {
  private readonly server: grpc.Server;

  constructor(
    private readonly port: number,
    private readonly handler: ISessionGrpcHandler
  ) {
    this.server = new grpc.Server();
    const protoPath = path.resolve(process.cwd(), "proto/session.proto");
    const packageDefinition = protoLoader.loadSync(protoPath, {
      keepCase: false,
      longs: String,
      enums: String,
      defaults: true,
      oneofs: true
    });

    const loaded = grpc.loadPackageDefinition(packageDefinition) as unknown as LoadedSessionProto;
    this.server.addService(loaded.session.SessionGrpcService.service, {
      CreateInstantSession: this.handler.createInstantSession,
      GetSessionById: this.handler.getSessionById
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
          console.log(`Session-service gRPC server listening on port ${this.port}`);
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
