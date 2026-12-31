-- AlterTable
ALTER TABLE "sessions" ADD COLUMN     "cancelled_by" "SessionInitiator",
ADD COLUMN     "dismissed_by_student" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "dismissed_by_mentor" BOOLEAN NOT NULL DEFAULT false;
