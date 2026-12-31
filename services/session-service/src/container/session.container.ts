import { CreateLearningRequestUseCase } from "../application/use-cases/skill-listings/create-learning-request.use-case.js";
import { CreateTeachingRequestUseCase } from "../application/use-cases/skill-listings/create-teaching-request.use-case.js";
import { GetSkillListingByIdUseCase } from "../application/use-cases/skill-listings/get-skill-listing-by-id.use-case.js";
import { GetSkillListingsUseCase } from "../application/use-cases/skill-listings/get-skill-listings.use-case.js";
import { env } from "../infrastructure/config/env.js";
import { UserGrpcClient } from "../infrastructure/grpc/clients/user-grpc.client.js";
import { SkillListingRepository } from "../infrastructure/repositories/skill-listing.repository.js";
import { SkillListingController } from "../presentation/controllers/skill-listing.controller.js";

export const skillListingRepository = new SkillListingRepository();
export const userGrpcClient = new UserGrpcClient(env.USER_SERVICE_GRPC_URL, env.GRPC_TIMEOUT_MS);

const createLearningRequestUseCase = new CreateLearningRequestUseCase(
  skillListingRepository,
  userGrpcClient
);
const createTeachingRequestUseCase = new CreateTeachingRequestUseCase(
  skillListingRepository,
  userGrpcClient
);
const getSkillListingsUseCase = new GetSkillListingsUseCase(skillListingRepository, userGrpcClient);
const getSkillListingByIdUseCase = new GetSkillListingByIdUseCase(
  skillListingRepository,
  userGrpcClient
);

export const skillListingController = new SkillListingController(
  createLearningRequestUseCase,
  createTeachingRequestUseCase,
  getSkillListingsUseCase,
  getSkillListingByIdUseCase
);
