-- Remove comment from accepts_system_emails column
COMMENT ON COLUMN "public"."users"."accepts_system_emails" IS NULL;

-- Drop the new email settings columns
ALTER TABLE "public"."users"
DROP COLUMN "purchase_emails_enabled",
DROP COLUMN "release_published_emails_enabled";