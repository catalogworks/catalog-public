-- Drop the functions
DROP FUNCTION IF EXISTS public.get_max_token_payout_nonce_for_contract(public.cr_contracts, json);
DROP FUNCTION IF EXISTS public.get_max_album_payout_nonce_for_contract(public.cr_contracts, json);

-- Drop the tables
DROP TABLE IF EXISTS public.update_token_artist_payout_address;
DROP TABLE IF EXISTS public.update_album_artist_payout_address;
