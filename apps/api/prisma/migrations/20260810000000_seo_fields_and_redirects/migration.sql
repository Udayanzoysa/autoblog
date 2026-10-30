-- CreateEnum
CREATE TYPE "RedirectEntityType" AS ENUM ('POST', 'CATEGORY');

-- AlterTable: categories SEO
ALTER TABLE "categories" ADD COLUMN "meta_title" VARCHAR(255);
ALTER TABLE "categories" ADD COLUMN "meta_description" VARCHAR(500);
ALTER TABLE "categories" ADD COLUMN "meta_keywords" JSONB NOT NULL DEFAULT '[]';

-- AlterTable: blog_posts SEO keywords
ALTER TABLE "blog_posts" ADD COLUMN "meta_keywords" JSONB NOT NULL DEFAULT '[]';

-- AlterTable: site_settings SEO
ALTER TABLE "site_settings" ADD COLUMN "og_image_media_id" UUID;
ALTER TABLE "site_settings" ADD COLUMN "meta_title" VARCHAR(255);
ALTER TABLE "site_settings" ADD COLUMN "meta_description" VARCHAR(500);
ALTER TABLE "site_settings" ADD COLUMN "meta_keywords" JSONB NOT NULL DEFAULT '[]';

-- CreateTable
CREATE TABLE "slug_redirects" (
    "id" UUID NOT NULL,
    "entity_type" "RedirectEntityType" NOT NULL,
    "old_slug" VARCHAR(500) NOT NULL,
    "new_slug" VARCHAR(500) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "slug_redirects_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "slug_redirects_entity_type_old_slug_key" ON "slug_redirects"("entity_type", "old_slug");
CREATE INDEX "slug_redirects_entity_type_new_slug_idx" ON "slug_redirects"("entity_type", "new_slug");

-- AddForeignKey
ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_og_image_media_id_fkey" FOREIGN KEY ("og_image_media_id") REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;
