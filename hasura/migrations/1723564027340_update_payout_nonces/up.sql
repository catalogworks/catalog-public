
CREATE TABLE "public"."update_album_artist_payout_address" ("release_id" uuid NOT NULL, "signature" text NOT NULL, "encoded_data" text NOT NULL, "nonce" integer NOT NULL, "transaction_hash" text, PRIMARY KEY ("release_id") , FOREIGN KEY ("release_id") REFERENCES "public"."releases"("id") ON UPDATE restrict ON DELETE cascade);COMMENT ON TABLE "public"."update_album_artist_payout_address" IS E'stores signatures needed to update payout address for albums';

CREATE TABLE "public"."update_token_artist_payout_address" ("track_id" uuid NOT NULL, "signature" text NOT NULL, "encoded_data" text NOT NULL, "nonce" integer NOT NULL, "transaction_hash" text, PRIMARY KEY ("track_id") , FOREIGN KEY ("track_id") REFERENCES "public"."tracks"("id") ON UPDATE restrict ON DELETE cascade);COMMENT ON TABLE "public"."update_token_artist_payout_address" IS E'stores signature data for updating a token artist payout address';

CREATE OR REPLACE FUNCTION public.get_max_album_payout_nonce_for_contract(cr_contract_row public.cr_contracts, hasura_session json)
RETURNS INTEGER
LANGUAGE sql
STABLE
AS $$
  SELECT MAX(upd.nonce)
  FROM public.update_album_artist_payout_address upd
  JOIN public.releases r ON upd.release_id = r.id
  WHERE r.creator_id = cr_contract_row.user_id;
$$;

CREATE OR REPLACE FUNCTION public.get_max_token_payout_nonce_for_contract(cr_contract_row public.cr_contracts, hasura_session json)
RETURNS INTEGER
LANGUAGE sql
STABLE
AS $$
  SELECT MAX(upd.nonce)
  FROM public.update_token_artist_payout_address upd
  JOIN public.tracks t ON upd.track_id = t.id
  WHERE t.artist_id = cr_contract_row.user_id;
$$;
