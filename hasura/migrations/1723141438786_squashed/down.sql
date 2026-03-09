-- Drop the functions
DROP FUNCTION public.get_max_album_nonce_for_contract(public.cr_contracts, json);
DROP FUNCTION public.get_max_album_token_id_for_contract(public.cr_contracts, json);

-- Drop the columns from the table
ALTER TABLE "public"."album_mint_configurations" DROP COLUMN "nonce";
ALTER TABLE "public"."album_mint_configurations" DROP COLUMN "max_token_id";
