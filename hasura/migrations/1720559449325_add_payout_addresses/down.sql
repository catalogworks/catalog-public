-- Remove the new column from the tracks table
ALTER TABLE "public"."tracks" 
DROP COLUMN "payout_address";

-- Remove the new column from the releases table
ALTER TABLE "public"."releases" 
DROP COLUMN "payout_address";
