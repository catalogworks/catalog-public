DROP VIEW IF EXISTS public.foreign_cosign_token_purchases;
DROP VIEW IF EXISTS public.foreign_cr_album_purchases;
DROP VIEW IF EXISTS public.foreign_cr_token_purchases;

DROP FOREIGN TABLE IF EXISTS public.cosign_token_purchased_with_computed, public.cr_album_purchased, public.cr_token_purchased;

DROP USER MAPPING IF EXISTS FOR CURRENT_USER SERVER squidward_foreign;

DROP SERVER IF EXISTS squidward_foreign;

DROP EXTENSION IF EXISTS postgres_fdw;