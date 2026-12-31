import { CreateSkillCategoryUseCase } from "../application/use-cases/categories/create-skill-category.use-case.js";
import { DeleteSkillCategoryUseCase } from "../application/use-cases/categories/delete-skill-category.use-case.js";
import { GetSkillCategoriesUseCase } from "../application/use-cases/categories/get-skill-categories.use-case.js";
import { UpdateSkillCategoryUseCase } from "../application/use-cases/categories/update-skill-category.use-case.js";
import { CreateLearningRequestUseCase } from "../application/use-cases/skill-listings/create-learning-request.use-case.js";
import { CreateTeachingRequestUseCase } from "../application/use-cases/skill-listings/create-teaching-request.use-case.js";
import { GetSkillListingByIdUseCase } from "../application/use-cases/skill-listings/get-skill-listing-by-id.use-case.js";
import { GetSkillListingsUseCase } from "../application/use-cases/skill-listings/get-skill-listings.use-case.js";
import { env } from "../infrastructure/config/env.js";
import { UserGrpcClient } from "../infrastructure/grpc/clients/user-grpc.client.js";
import { SkillCategoryRepository } from "../infrastructure/repositories/skill-category.repository.js";
import { SkillListingRepository } from "../infrastructure/repositories/skill-listing.repository.js";
import { SkillCategoryController } from "../presentation/controllers/skill-category.controller.js";
import { SkillListingController } from "../presentation/controllers/skill-listing.controller.js";

export const skillListingRepository = new SkillListingRepository();
export const skillCategoryRepository = new SkillCategoryRepository();
export const userGrpcClient = new UserGrpcClient(env.USER_SERVICE_GRPC_URL, env.GRPC_TIMEOUT_MS);

const createLearningRequestUseCase = new CreateLearningRequestUseCase(
  skillListingRepository,
  skillCategoryRepository,
  userGrpcClient
);
const createTeachingRequestUseCase = new CreateTeachingRequestUseCase(
  skillListingRepository,
  skillCategoryRepository,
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

const getSkillCategoriesUseCase = new GetSkillCategoriesUseCase(skillCategoryRepository);
const createSkillCategoryUseCase = new CreateSkillCategoryUseCase(skillCategoryRepository);
const updateSkillCategoryUseCase = new UpdateSkillCategoryUseCase(skillCategoryRepository);
const deleteSkillCategoryUseCase = new DeleteSkillCategoryUseCase(skillCategoryRepository);

export const skillCategoryController = new SkillCategoryController(
  getSkillCategoriesUseCase,
  createSkillCategoryUseCase,
  updateSkillCategoryUseCase,
  deleteSkillCategoryUseCase
);
