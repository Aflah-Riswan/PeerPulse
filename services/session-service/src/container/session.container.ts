import { CreateLearningRequestUseCase } from "../application/use-cases/skill-listings/create-learning-request.use-case.js";
import { CreateTeachingRequestUseCase } from "../application/use-cases/skill-listings/create-teaching-request.use-case.js";
import { SessionGrpcService } from "../application/use-cases/sessions/session-grpc.service.js";
import { env } from "../infrastructure/config/env.js";
import { UserGrpcClient } from "../infrastructure/grpc/clients/user-grpc.client.js";
import { SessionGrpcHandler } from "../infrastructure/grpc/handlers/session-grpc.handler.js";
import { SessionGrpcServer } from "../infrastructure/grpc/session-grpc.server.js";
import { SessionRepository } from "../infrastructure/repositories/session.repository.js";
import { SkillListingRepository } from "../infrastructure/repositories/skill-listing.repository.js";
import { SkillListingController } from "../presentation/controllers/skill-listing.controller.js";

export const skillListingRepository = new SkillListingRepository();
export const sessionRepository = new SessionRepository();
export const userGrpcClient = new UserGrpcClient(env.USER_SERVICE_GRPC_URL, env.GRPC_TIMEOUT_MS);

const createLearningRequestUseCase = new CreateLearningRequestUseCase(
  skillListingRepository,
  userGrpcClient
);
const createTeachingRequestUseCase = new CreateTeachingRequestUseCase(
  skillListingRepository,
  userGrpcClient
);

export const skillListingController = new SkillListingController(
  createLearningRequestUseCase,
  createTeachingRequestUseCase
);

const sessionGrpcService = new SessionGrpcService(sessionRepository, userGrpcClient);
const sessionGrpcHandler = new SessionGrpcHandler(sessionGrpcService);

export const sessionGrpcServer = new SessionGrpcServer(env.GRPC_PORT, sessionGrpcHandler);
