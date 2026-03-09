
alter table "public"."album_mint_configurations" add column "nonce" integer
 null;

alter table "public"."album_mint_configurations" add column "max_token_id" integer
 not null;

CREATE OR REPLACE FUNCTION public.get_max_album_nonce_for_contract(cr_contract_row public.cr_contracts, hasura_session json)
RETURNS INTEGER
LANGUAGE sql
STABLE
AS $$
  SELECT MAX(amc.nonce)
  FROM public.album_mint_configurations amc
  JOIN public.releases r ON amc.release_id = r.id
  WHERE r.creator_id = cr_contract_row.user_id;
$$;

CREATE OR REPLACE FUNCTION public.get_max_album_token_id_for_contract(cr_contract_row public.cr_contracts, hasura_session json)
RETURNS INTEGER
LANGUAGE sql
STABLE
AS $$
  SELECT MAX(amc.max_token_id)
  FROM public.album_mint_configurations amc
  JOIN public.releases r ON amc.release_id = r.id
  WHERE r.creator_id = cr_contract_row.user_id;
$$;
