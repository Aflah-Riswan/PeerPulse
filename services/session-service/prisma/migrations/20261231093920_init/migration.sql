-- CreateEnum
CREATE TYPE "SkillListingType" AS ENUM ('learn', 'teach');

-- CreateEnum
CREATE TYPE "SkillLevel" AS ENUM ('beginner', 'intermediate', 'advanced');

-- CreateEnum
CREATE TYPE "PricingType" AS ENUM ('free', 'paid');

-- CreateEnum
CREATE TYPE "SkillListingStatus" AS ENUM ('open', 'matched', 'completed', 'closed', 'taken_down');

-- CreateEnum
CREATE TYPE "EscrowStatus" AS ENUM ('none', 'held', 'released', 'refunded', 'disputed');

-- CreateEnum
CREATE TYPE "SessionStatus" AS ENUM ('pending', 'scheduled', 'live', 'completed', 'rejected', 'cancelled', 'disputed');

-- CreateEnum
CREATE TYPE "DisputeStatus" AS ENUM ('open', 'review', 'resolved');

-- CreateEnum
CREATE TYPE "DisputeResolution" AS ENUM ('release_to_mentor', 'refund_to_student', 'dismissed');

-- CreateTable
CREATE TABLE "skill_listings" (
    "id" UUID NOT NULL,
    "user_id" TEXT NOT NULL,
    "type" "SkillListingType" NOT NULL,
    "topic" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "skill_name" TEXT NOT NULL,
    "level" "SkillLevel" NOT NULL,
    "description" TEXT NOT NULL,
    "pricing_type" "PricingType" NOT NULL,
    "price_inr" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "urgency" TEXT NOT NULL,
    "preferred_date" TEXT NOT NULL,
    "deadline_date" TEXT NOT NULL,
    "time_of_day" TEXT NOT NULL,
    "target_time" TEXT NOT NULL,
    "duration_minutes" INTEGER NOT NULL DEFAULT 60,
    "preferred_language" TEXT NOT NULL,
    "secondary_language" TEXT NOT NULL DEFAULT 'None',
    "status" "SkillListingStatus" NOT NULL DEFAULT 'open',
    "taken_down_reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "skill_listings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" UUID NOT NULL,
    "student_id" TEXT NOT NULL,
    "mentor_id" TEXT NOT NULL,
    "listing_id" UUID,
    "recording_url" TEXT,
    "topic" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "student_note" TEXT NOT NULL DEFAULT '',
    "scheduled_date" TEXT NOT NULL,
    "time_slot" TEXT NOT NULL,
    "start_time" TEXT NOT NULL,
    "end_time" TEXT NOT NULL,
    "new_scheduled_date" TEXT,
    "new_time_slot" TEXT,
    "new_start_time" TEXT,
    "new_end_time" TEXT,
    "duration_minutes" INTEGER NOT NULL DEFAULT 60,
    "pricing_type" "PricingType" NOT NULL DEFAULT 'free',
    "fee_amount_inr" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "escrow_status" "EscrowStatus" NOT NULL DEFAULT 'none',
    "status" "SessionStatus" NOT NULL DEFAULT 'pending',
    "live_room_id" TEXT NOT NULL,
    "actual_started_at" TIMESTAMP(3),
    "actual_ended_at" TIMESTAMP(3),
    "rejection_reason" TEXT,
    "session_notes" TEXT NOT NULL DEFAULT '',
    "assigned_ai_topics" JSONB NOT NULL DEFAULT '[]',
    "has_reviewed" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reviews" (
    "id" UUID NOT NULL,
    "session_id" UUID NOT NULL,
    "mentor_id" TEXT NOT NULL,
    "student_id" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "compliments" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "comment" TEXT NOT NULL DEFAULT '',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "disputes" (
    "id" UUID NOT NULL,
    "session_id" UUID NOT NULL,
    "complained_by" TEXT NOT NULL,
    "accused_id" TEXT NOT NULL,
    "disputed_amount_inr" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "reason" TEXT NOT NULL,
    "complaint_description" TEXT NOT NULL,
    "status" "DisputeStatus" NOT NULL DEFAULT 'open',
    "resolution" "DisputeResolution",
    "admin_ruling_notes" TEXT,
    "resolved_by" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolved_at" TIMESTAMP(3),

    CONSTRAINT "disputes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "skill_listings_type_status_category_created_at_idx" ON "skill_listings"("type", "status", "category", "created_at");

-- CreateIndex
CREATE INDEX "skill_listings_user_id_status_idx" ON "skill_listings"("user_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_live_room_id_key" ON "sessions"("live_room_id");

-- CreateIndex
CREATE INDEX "sessions_student_id_status_idx" ON "sessions"("student_id", "status");

-- CreateIndex
CREATE INDEX "sessions_mentor_id_status_idx" ON "sessions"("mentor_id", "status");

-- CreateIndex
CREATE INDEX "sessions_mentor_id_scheduled_date_start_time_idx" ON "sessions"("mentor_id", "scheduled_date", "start_time");

-- CreateIndex
CREATE UNIQUE INDEX "reviews_session_id_key" ON "reviews"("session_id");

-- CreateIndex
CREATE INDEX "reviews_mentor_id_created_at_idx" ON "reviews"("mentor_id", "created_at");

-- CreateIndex
CREATE INDEX "disputes_session_id_idx" ON "disputes"("session_id");

-- CreateIndex
CREATE INDEX "disputes_status_created_at_idx" ON "disputes"("status", "created_at");

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_listing_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "skill_listings"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disputes" ADD CONSTRAINT "disputes_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
