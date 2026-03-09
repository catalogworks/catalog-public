CREATE TYPE public.catalog_select_type AS ENUM ('release', 'track');

CREATE SEQUENCE public.catalog_selects_order_seq START WITH 1;

CREATE TABLE public.catalog_selects (
    id uuid DEFAULT public.gen_random_uuid() PRIMARY KEY,
    type catalog_select_type NOT NULL,
    release_id uuid UNIQUE REFERENCES public.releases(id) ON DELETE CASCADE,
    track_id uuid UNIQUE REFERENCES public.tracks(id) ON DELETE CASCADE,
    selected_by text REFERENCES public.users(id) ON DELETE SET NULL,
    "order" integer NOT NULL UNIQUE DEFAULT nextval('public.catalog_selects_order_seq'),
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT catalog_selects_type_check CHECK (
        (type = 'release' AND release_id IS NOT NULL AND track_id IS NULL) OR
        (type = 'track' AND track_id IS NOT NULL AND release_id IS NULL)
    )
);

COMMENT ON COLUMN public.catalog_selects."order" IS 'auto-increments on failed & successful inserts (higher values appear first on the client)';
COMMENT ON COLUMN public.catalog_selects.selected_by IS 'selectaaa (becomes NULL if user is deleted)';

CREATE TRIGGER set_public_catalog_selects_updated_at
    BEFORE UPDATE ON public.catalog_selects
    FOR EACH ROW
    EXECUTE FUNCTION public.set_current_timestamp_updated_at();

CREATE INDEX catalog_selects_order_idx ON public.catalog_selects ("order" DESC);
