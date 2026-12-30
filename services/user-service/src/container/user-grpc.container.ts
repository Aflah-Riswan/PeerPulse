import { env } from "../config/env.js";
import { UserGrpcServer } from "../infrastructure/grpc/grpc.server.js";
import { UserGrpcHandler } from "../infrastructure/grpc/handlers/user-grpc.handler.js";
import { UserRepository } from "../repositories/implements/user.repository.js";
import { UserGrpcService } from "../services/implements/user-grpc.service.js";

const userRepository = new UserRepository();
const userGrpcService = new UserGrpcService(userRepository);
const userGrpcHandler = new UserGrpcHandler(userGrpcService);

export const userGrpcServer = new UserGrpcServer(env.GRPC_PORT, userGrpcHandler);
