import { CreateSkillCategoryUseCase } from "../application/use-cases/categories/create-skill-category.use-case.js";
import { DeleteSkillCategoryUseCase } from "../application/use-cases/categories/delete-skill-category.use-case.js";
import { GetSkillCategoriesUseCase } from "../application/use-cases/categories/get-skill-categories.use-case.js";
import { UpdateSkillCategoryUseCase } from "../application/use-cases/categories/update-skill-category.use-case.js";
import { DeleteMyRequestUseCase } from "../application/use-cases/learnings/delete-my-request.use-case.js";
import { GetMyActiveRequestsUseCase } from "../application/use-cases/learnings/get-my-active-requests.use-case.js";
import { GetMyFavoriteMentorsUseCase } from "../application/use-cases/learnings/get-my-favorite-mentors.use-case.js";
import { GetMyLearningSummaryUseCase } from "../application/use-cases/learnings/get-my-learning-summary.use-case.js";
import { GetMyMentorOffersUseCase } from "../application/use-cases/learnings/get-my-mentor-offers.use-case.js";
import { GetMyPastSessionsUseCase } from "../application/use-cases/learnings/get-my-past-sessions.use-case.js";
import { GetMyUpcomingClassesUseCase } from "../application/use-cases/learnings/get-my-upcoming-classes.use-case.js";
import { UpdateMyRequestUseCase } from "../application/use-cases/learnings/update-my-request.use-case.js";
import { AcceptSessionProposalUseCase } from "../application/use-cases/sessions/accept-session-proposal.use-case.js";
import { AssignAiInterviewUseCase } from "../application/use-cases/sessions/assign-ai-interview.use-case.js";
import { BookSessionUseCase } from "../application/use-cases/sessions/book-session.use-case.js";
import { CancelSessionUseCase } from "../application/use-cases/sessions/cancel-session.use-case.js";
import { CompleteSessionUseCase } from "../application/use-cases/sessions/complete-session.use-case.js";
import { GetLiveRoomDetailsUseCase } from "../application/use-cases/sessions/get-live-room-details.use-case.js";
import { JoinLiveRoomUseCase } from "../application/use-cases/sessions/join-live-room.use-case.js";
import { OfferToTeachUseCase } from "../application/use-cases/sessions/offer-to-teach.use-case.js";
import { ReactivateCancelledSessionUseCase } from "../application/use-cases/sessions/reactivate-cancelled-session.use-case.js";
import { RejectSessionProposalUseCase } from "../application/use-cases/sessions/reject-session-proposal.use-case.js";
import { ReportSessionAbuseUseCase } from "../application/use-cases/sessions/report-session-abuse.use-case.js";
import { SubmitSessionReviewUseCase } from "../application/use-cases/sessions/submit-session-review.use-case.js";
import { UpdateSessionNotesUseCase } from "../application/use-cases/sessions/update-session-notes.use-case.js";
import { CreateLearningRequestUseCase } from "../application/use-cases/skill-listings/create-learning-request.use-case.js";
import { CreateTeachingRequestUseCase } from "../application/use-cases/skill-listings/create-teaching-request.use-case.js";
import { GetSkillListingByIdUseCase } from "../application/use-cases/skill-listings/get-skill-listing-by-id.use-case.js";
import { GetSkillListingsUseCase } from "../application/use-cases/skill-listings/get-skill-listings.use-case.js";
import { DeleteMyTeachingOfferUseCase } from "../application/use-cases/teachings/delete-my-teaching-offer.use-case.js";
import { GetMyTeachingAppreciationsUseCase } from "../application/use-cases/teachings/get-my-teaching-appreciations.use-case.js";
import { GetMyTeachingOffersUseCase } from "../application/use-cases/teachings/get-my-teaching-offers.use-case.js";
import { GetMyTeachingSummaryUseCase } from "../application/use-cases/teachings/get-my-teaching-summary.use-case.js";
import { GetTeachingPastSessionsUseCase } from "../application/use-cases/teachings/get-teaching-past-sessions.use-case.js";
import { GetTeachingSentOffersUseCase } from "../application/use-cases/teachings/get-teaching-sent-offers.use-case.js";
import { GetTeachingStudentRequestsUseCase } from "../application/use-cases/teachings/get-teaching-student-requests.use-case.js";
import { GetTeachingUpcomingClassesUseCase } from "../application/use-cases/teachings/get-teaching-upcoming-classes.use-case.js";
import { UpdateMyTeachingOfferUseCase } from "../application/use-cases/teachings/update-my-teaching-offer.use-case.js";
import { env } from "../infrastructure/config/env.js";
import { runInTransaction } from "../infrastructure/database/prisma.js";
import { esClient } from "../infrastructure/elasticsearch/elasticsearch.js";
import { SkillListingSearchClient } from "../infrastructure/elasticsearch/skill-listing-search.client.js";
import { UserGrpcClient } from "../infrastructure/grpc/clients/user-grpc.client.js";
import { ReviewRepository } from "../infrastructure/repositories/review.repository.js";
import { DisputeRepository } from "../infrastructure/repositories/dispute.repository.js";
import { SessionRepository } from "../infrastructure/repositories/session.repository.js";
import { SkillCategoryRepository } from "../infrastructure/repositories/skill-category.repository.js";
import { SkillListingRepository } from "../infrastructure/repositories/skill-listing.repository.js";
import { MyLearningsController } from "../presentation/controllers/my-learnings.controller.js";
import { MyTeachingsController } from "../presentation/controllers/my-teachings.controller.js";
import { SessionBookingController } from "../presentation/controllers/session-booking.controller.js";
import { SkillCategoryController } from "../presentation/controllers/skill-category.controller.js";
import { SkillListingController } from "../presentation/controllers/skill-listing.controller.js";

export const skillListingRepository = new SkillListingRepository();
export const skillCategoryRepository = new SkillCategoryRepository();
export const sessionRepository = new SessionRepository();
export const reviewRepository = new ReviewRepository();
export const disputeRepository = new DisputeRepository();
export const userGrpcClient = new UserGrpcClient(env.USER_SERVICE_GRPC_URL, env.GRPC_TIMEOUT_MS);
export const skillListingSearchClient = new SkillListingSearchClient(esClient);

const createLearningRequestUseCase = new CreateLearningRequestUseCase(
  skillListingRepository,
  skillCategoryRepository,
  userGrpcClient,
  skillListingSearchClient
);
const createTeachingRequestUseCase = new CreateTeachingRequestUseCase(
  skillListingRepository,
  skillCategoryRepository,
  userGrpcClient,
  skillListingSearchClient
);
const getSkillListingsUseCase = new GetSkillListingsUseCase(
  skillListingRepository,
  userGrpcClient,
  skillListingSearchClient
);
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

const getMyLearningSummaryUseCase = new GetMyLearningSummaryUseCase(sessionRepository);
const getMyUpcomingClassesUseCase = new GetMyUpcomingClassesUseCase(
  sessionRepository,
  reviewRepository,
  userGrpcClient
);
const getMyPastSessionsUseCase = new GetMyPastSessionsUseCase(
  sessionRepository,
  reviewRepository,
  userGrpcClient,
  skillListingRepository
);
const getMyActiveRequestsUseCase = new GetMyActiveRequestsUseCase(
  skillListingRepository,
  userGrpcClient
);
const updateMyRequestUseCase = new UpdateMyRequestUseCase(
  skillListingRepository,
  skillCategoryRepository,
  userGrpcClient,
  skillListingSearchClient,
  sessionRepository
);
const deleteMyRequestUseCase = new DeleteMyRequestUseCase(
  skillListingRepository,
  skillListingSearchClient,
  sessionRepository
);
const getMyFavoriteMentorsUseCase = new GetMyFavoriteMentorsUseCase(
  reviewRepository,
  sessionRepository,
  userGrpcClient
);

export const myLearningsController = new MyLearningsController(
  getMyLearningSummaryUseCase,
  getMyUpcomingClassesUseCase,
  new GetMyMentorOffersUseCase(sessionRepository, reviewRepository, userGrpcClient),
  getMyPastSessionsUseCase,
  getMyActiveRequestsUseCase,
  updateMyRequestUseCase,
  deleteMyRequestUseCase,
  getMyFavoriteMentorsUseCase
);

const getMyTeachingSummaryUseCase = new GetMyTeachingSummaryUseCase(
  sessionRepository,
  reviewRepository,
  userGrpcClient
);
const getTeachingUpcomingClassesUseCase = new GetTeachingUpcomingClassesUseCase(
  sessionRepository,
  reviewRepository,
  userGrpcClient
);
const getTeachingStudentRequestsUseCase = new GetTeachingStudentRequestsUseCase(
  sessionRepository,
  reviewRepository,
  userGrpcClient
);
const getTeachingPastSessionsUseCase = new GetTeachingPastSessionsUseCase(
  sessionRepository,
  reviewRepository,
  userGrpcClient,
  skillListingRepository
);
const getMyTeachingOffersUseCase = new GetMyTeachingOffersUseCase(
  skillListingRepository,
  userGrpcClient
);
const updateMyTeachingOfferUseCase = new UpdateMyTeachingOfferUseCase(
  skillListingRepository,
  skillCategoryRepository,
  userGrpcClient,
  skillListingSearchClient,
  sessionRepository
);
const deleteMyTeachingOfferUseCase = new DeleteMyTeachingOfferUseCase(
  skillListingRepository,
  skillListingSearchClient,
  sessionRepository
);
const getMyTeachingAppreciationsUseCase = new GetMyTeachingAppreciationsUseCase(
  reviewRepository,
  userGrpcClient
);

export const myTeachingsController = new MyTeachingsController(
  getMyTeachingSummaryUseCase,
  getTeachingUpcomingClassesUseCase,
  getTeachingStudentRequestsUseCase,
  new GetTeachingSentOffersUseCase(sessionRepository, reviewRepository, userGrpcClient),
  getTeachingPastSessionsUseCase,
  getMyTeachingOffersUseCase,
  updateMyTeachingOfferUseCase,
  deleteMyTeachingOfferUseCase,
  getMyTeachingAppreciationsUseCase
);

const bookSessionUseCase = new BookSessionUseCase(
  skillListingRepository,
  sessionRepository,
  userGrpcClient
);
const offerToTeachUseCase = new OfferToTeachUseCase(
  skillListingRepository,
  sessionRepository,
  userGrpcClient
);
const acceptSessionProposalUseCase = new AcceptSessionProposalUseCase(
  sessionRepository,
  skillListingRepository,
  userGrpcClient,
  { run: runInTransaction },
  skillListingSearchClient
);
const rejectSessionProposalUseCase = new RejectSessionProposalUseCase(sessionRepository);
const cancelSessionUseCase = new CancelSessionUseCase(
  sessionRepository,
  skillListingRepository,
  skillListingSearchClient
);
const reactivateCancelledSessionUseCase = new ReactivateCancelledSessionUseCase(
  sessionRepository,
  skillListingRepository,
  userGrpcClient,
  { run: runInTransaction },
  skillListingSearchClient
);
const completeSessionUseCase = new CompleteSessionUseCase(
  sessionRepository,
  skillListingRepository,
  userGrpcClient,
  { run: runInTransaction },
  skillListingSearchClient
);
const updateSessionNotesUseCase = new UpdateSessionNotesUseCase(sessionRepository);
const submitSessionReviewUseCase = new SubmitSessionReviewUseCase(
  sessionRepository,
  reviewRepository,
  userGrpcClient,
  { run: runInTransaction }
);

const reportSessionAbuseUseCase = new ReportSessionAbuseUseCase(
  sessionRepository,
  disputeRepository,
  { run: runInTransaction }
);
const assignAiInterviewUseCase = new AssignAiInterviewUseCase(sessionRepository);

export const joinLiveRoomUseCase = new JoinLiveRoomUseCase(
  sessionRepository,
  userGrpcClient,
  reviewRepository
);
const getLiveRoomDetailsUseCase = new GetLiveRoomDetailsUseCase(
  sessionRepository,
  userGrpcClient,
  reviewRepository
);
export const sessionBookingController = new SessionBookingController(
  bookSessionUseCase,
  offerToTeachUseCase,
  acceptSessionProposalUseCase,
  rejectSessionProposalUseCase,
  cancelSessionUseCase,
  reactivateCancelledSessionUseCase,
  completeSessionUseCase,
  updateSessionNotesUseCase,
  submitSessionReviewUseCase,
  joinLiveRoomUseCase,
  getLiveRoomDetailsUseCase,
  reportSessionAbuseUseCase,
  assignAiInterviewUseCase
);
