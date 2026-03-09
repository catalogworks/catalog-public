-- Revert the unique constraint change on the tracks table
ALTER TABLE "public"."tracks" DROP CONSTRAINT IF EXISTS "tracks_nft_id_contract_address_key";
ALTER TABLE "public"."tracks" ADD CONSTRAINT "tracks_nft_address_key" UNIQUE ("nft_address");

-- Revert the album_id column change on the releases table
ALTER TABLE "public"."releases" DROP COLUMN IF EXISTS "album_id";
ALTER TABLE "public"."releases" ADD COLUMN "album_id" INTEGER;

