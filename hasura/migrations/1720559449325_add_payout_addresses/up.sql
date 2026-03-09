-- Add the new column to the tracks table
ALTER TABLE "public"."tracks" 
ADD COLUMN "payout_address" TEXT NULL;

-- Add the new column to the releases table
ALTER TABLE "public"."releases" 
ADD COLUMN "payout_address" TEXT NULL;

-- Update the new column in releases to set its value to creator_id
UPDATE "public"."releases" 
SET "payout_address" = "creator_id";

-- Set the new column in releases as NOT NULL
ALTER TABLE "public"."releases" 
ALTER COLUMN "payout_address" SET NOT NULL;
