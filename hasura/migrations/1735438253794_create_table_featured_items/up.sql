CREATE TYPE featured_item_type AS ENUM ('release', 'story');

CREATE TABLE public.featured_items (
    id uuid DEFAULT public.gen_random_uuid() NOT NULL PRIMARY KEY,
    type featured_item_type NOT NULL,
    "order" integer NOT NULL UNIQUE,
    title text,
    description text NOT NULL,
    image_uri text,
    button_text text,
    url text,
    release_id uuid REFERENCES public.releases(id),
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT featured_items_required_fields_check CHECK (
        CASE type
            WHEN 'release' THEN release_id IS NOT NULL
            WHEN 'story' THEN (
                title IS NOT NULL AND 
                image_uri IS NOT NULL AND 
                url IS NOT NULL
            )
        END
    )
);

CREATE TRIGGER set_public_featured_items_updated_at
    BEFORE UPDATE ON public.featured_items
    FOR EACH ROW
    EXECUTE FUNCTION public.set_current_timestamp_updated_at();
