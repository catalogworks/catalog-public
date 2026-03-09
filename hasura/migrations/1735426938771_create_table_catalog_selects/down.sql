DROP INDEX IF EXISTS public.catalog_selects_order_idx;

DROP TRIGGER IF EXISTS set_public_catalog_selects_updated_at ON public.catalog_selects;

DROP TABLE IF EXISTS public.catalog_selects;

DROP SEQUENCE IF EXISTS public.catalog_selects_order_seq;

DROP TYPE IF EXISTS public.catalog_select_type;