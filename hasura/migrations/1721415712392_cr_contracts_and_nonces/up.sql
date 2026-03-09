
CREATE TABLE "public"."cr_contracts" ("user_id" text NOT NULL, "chain_id" integer NOT NULL, "contract_address" text NOT NULL, PRIMARY KEY ("user_id") , FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON UPDATE restrict ON DELETE cascade);COMMENT ON TABLE "public"."cr_contracts" IS E'stores crc addresses';

alter table "public"."release_tracks" add column "nonce" integer
 null;

CREATE OR REPLACE FUNCTION public.get_max_nonce_for_contract(cr_contract_row public.cr_contracts, hasura_session json)
RETURNS INTEGER
LANGUAGE sql
STABLE
AS $$
  SELECT MAX(rt.nonce)
  FROM public.release_tracks rt
  JOIN public.releases r ON rt.release_id = r.id
  WHERE r.creator_id = cr_contract_row.user_id;
$$;

alter table "public"."cr_contracts" add constraint "cr_contracts_user_id_chain_id_contract_address_key" unique ("user_id", "chain_id", "contract_address");
