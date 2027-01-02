-- DropIndex
DROP INDEX "reviews_session_id_key";

-- AlterTable
ALTER TABLE "reviews" ADD COLUMN     "reviewer_role" "SessionInitiator" NOT NULL DEFAULT 'student';

-- CreateIndex
CREATE INDEX "reviews_student_id_created_at_idx" ON "reviews"("student_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "reviews_session_id_reviewer_role_key" ON "reviews"("session_id", "reviewer_role");
