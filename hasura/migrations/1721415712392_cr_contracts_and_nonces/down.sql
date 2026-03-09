
ALTER TABLE "public"."cr_contracts" DROP CONSTRAINT "cr_contracts_user_id_chain_id_contract_address_key";

DROP TABLE "public"."cr_contracts";

DROP FUNCTION IF EXISTS public.get_max_nonce_for_contract(public.cr_contracts, json);

ALTER TABLE "public"."release_tracks" DROP COLUMN IF EXISTS "nonce";

DROP TABLE IF EXISTS "public"."cr_contracts";
