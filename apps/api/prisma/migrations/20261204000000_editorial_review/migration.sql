-- CreateEnum
CREATE TYPE "EditorialStatus" AS ENUM ('PENDING_REVIEW', 'APPROVED', 'PUBLISHED', 'MISSED');

-- CreateTable
CREATE TABLE "editorial_drafts" (
    "id" UUID NOT NULL,
    "external_id" VARCHAR(255) NOT NULL,
    "revision" INTEGER NOT NULL DEFAULT 1,
    "status" "EditorialStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
    "title" VARCHAR(500) NOT NULL,
    "slug" VARCHAR(500) NOT NULL,
    "excerpt" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "meta_title" VARCHAR(255) NOT NULL,
    "meta_description" VARCHAR(500) NOT NULL,
    "category_ids" UUID[],
    "sources" JSONB NOT NULL,
    "image_bytes" BYTEA,
    "image_file_name" VARCHAR(255),
    "approved_by_id" UUID,
    "scheduled_at" TIMESTAMPTZ(6),
    "published_post_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "editorial_drafts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "editorial_deliveries" (
    "draft_id" UUID NOT NULL,
    "revision" INTEGER NOT NULL,
    "recipient" VARCHAR(255) NOT NULL,
    "thread_id" VARCHAR(255) NOT NULL,
    "message_id" VARCHAR(255) NOT NULL,
    "sent_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "editorial_deliveries_pkey" PRIMARY KEY ("draft_id","revision","recipient")
);

-- CreateTable
CREATE TABLE "editorial_image_replies" (
    "message_id" VARCHAR(255) NOT NULL,
    "draft_id" UUID NOT NULL,
    "hash" VARCHAR(64) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "editorial_image_replies_pkey" PRIMARY KEY ("message_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "editorial_drafts_external_id_key" ON "editorial_drafts"("external_id");

-- CreateIndex
CREATE UNIQUE INDEX "editorial_drafts_slug_key" ON "editorial_drafts"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "editorial_drafts_scheduled_at_key" ON "editorial_drafts"("scheduled_at");

-- CreateIndex
CREATE UNIQUE INDEX "editorial_drafts_published_post_id_key" ON "editorial_drafts"("published_post_id");

-- CreateIndex
CREATE INDEX "editorial_drafts_status_scheduled_at_idx" ON "editorial_drafts"("status", "scheduled_at");

-- CreateIndex
CREATE UNIQUE INDEX "editorial_deliveries_thread_id_key" ON "editorial_deliveries"("thread_id");

-- CreateIndex
CREATE UNIQUE INDEX "editorial_deliveries_message_id_key" ON "editorial_deliveries"("message_id");

-- CreateIndex
CREATE UNIQUE INDEX "editorial_image_replies_draft_id_hash_key" ON "editorial_image_replies"("draft_id", "hash");

-- AddForeignKey
ALTER TABLE "editorial_drafts" ADD CONSTRAINT "editorial_drafts_approved_by_id_fkey" FOREIGN KEY ("approved_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "editorial_drafts" ADD CONSTRAINT "editorial_drafts_published_post_id_fkey" FOREIGN KEY ("published_post_id") REFERENCES "blog_posts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "editorial_deliveries" ADD CONSTRAINT "editorial_deliveries_draft_id_fkey" FOREIGN KEY ("draft_id") REFERENCES "editorial_drafts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "editorial_image_replies" ADD CONSTRAINT "editorial_image_replies_draft_id_fkey" FOREIGN KEY ("draft_id") REFERENCES "editorial_drafts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
