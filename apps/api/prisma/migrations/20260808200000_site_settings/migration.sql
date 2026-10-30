-- CreateEnum
CREATE TYPE "ThemeMode" AS ENUM ('DARK', 'LIGHT', 'SYSTEM');

-- CreateEnum
CREATE TYPE "ButtonStyle" AS ENUM ('SOLID', 'OUTLINE', 'SOFT');

-- CreateEnum
CREATE TYPE "ButtonRadius" AS ENUM ('SHARP', 'ROUNDED', 'PILL');

-- CreateTable
CREATE TABLE "site_settings" (
    "id" UUID NOT NULL,
    "key" VARCHAR(32) NOT NULL DEFAULT 'default',
    "site_name" VARCHAR(255) NOT NULL,
    "tagline" VARCHAR(500) NOT NULL,
    "logo_media_id" UUID,
    "favicon_media_id" UUID,
    "theme_mode" "ThemeMode" NOT NULL DEFAULT 'DARK',
    "accent_color" VARCHAR(32) NOT NULL,
    "background_color" VARCHAR(32) NOT NULL,
    "surface_color" VARCHAR(32) NOT NULL,
    "text_color" VARCHAR(32) NOT NULL,
    "muted_text_color" VARCHAR(32) NOT NULL,
    "button_style" "ButtonStyle" NOT NULL DEFAULT 'SOLID',
    "button_radius" "ButtonRadius" NOT NULL DEFAULT 'ROUNDED',
    "newsletter_title" VARCHAR(255) NOT NULL,
    "newsletter_blurb" VARCHAR(500) NOT NULL,
    "trending_tags" JSONB NOT NULL DEFAULT '[]',
    "partner_title" VARCHAR(255) NOT NULL,
    "partner_body" VARCHAR(500) NOT NULL,
    "partner_cta" VARCHAR(100) NOT NULL,
    "partner_url" VARCHAR(1000) NOT NULL,
    "footer_blurb" VARCHAR(500) NOT NULL,
    "social_links" JSONB NOT NULL DEFAULT '[]',
    "show_newsletter" BOOLEAN NOT NULL DEFAULT true,
    "show_trending_tags" BOOLEAN NOT NULL DEFAULT true,
    "show_partner_card" BOOLEAN NOT NULL DEFAULT true,
    "show_trending_posts" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "site_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "site_settings_key_key" ON "site_settings"("key");

-- AddForeignKey
ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_media_id_fkey" FOREIGN KEY ("logo_media_id") REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_favicon_media_id_fkey" FOREIGN KEY ("favicon_media_id") REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;
