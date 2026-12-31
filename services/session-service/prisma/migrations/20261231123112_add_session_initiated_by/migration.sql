-- CreateEnum
CREATE TYPE "SessionInitiator" AS ENUM ('student', 'mentor');

-- AlterTable
ALTER TABLE "sessions" ADD COLUMN     "initiated_by" "SessionInitiator" NOT NULL DEFAULT 'student';
