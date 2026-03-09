ALTER TABLE "public"."users" 
ADD COLUMN "purchase_emails_enabled" boolean NOT NULL DEFAULT true,
ADD COLUMN "release_published_emails_enabled" boolean NOT NULL DEFAULT true;

-- Set purchase_emails_enabled based on accepts_system_emails for existing users
UPDATE "public"."users" 
SET "purchase_emails_enabled" = "accepts_system_emails"
WHERE "accepts_system_emails" IS NOT NULL;

-- Add comment to the legacy marketplace email notifications field
COMMENT ON COLUMN "public"."users"."accepts_system_emails" IS 'Used for legacy marketplace notifications';