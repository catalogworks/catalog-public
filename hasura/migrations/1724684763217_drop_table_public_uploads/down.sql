CREATE TABLE public.uploads (
    id uuid DEFAULT public.gen_random_uuid() NOT NULL,
    artist_id text NOT NULL,
    title text NOT NULL,
    description text,
    duration numeric NOT NULL,
    price numeric,
    slug text NOT NULL,
    short_url text NOT NULL,
    ipfs_hash_audio text NOT NULL,
    ipfs_hash_artwork text NOT NULL,
    ipfs_hash_lossy_audio text NOT NULL,
    ipfs_hash_lossy_artwork text NOT NULL,
    artist_fee numeric NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    mime_type text NOT NULL,
    artwork_mime_type text NOT NULL,
    content_hash text NOT NULL,
    project_notes text,
    project_title text,
    track_number integer,
    tags jsonb
);

ALTER TABLE ONLY public.uploads
    ADD CONSTRAINT uploads_ipfs_hash_audio_key UNIQUE (ipfs_hash_audio);

ALTER TABLE ONLY public.uploads
    ADD CONSTRAINT uploads_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.uploads
    ADD CONSTRAINT uploads_slug_key UNIQUE (slug);

CREATE TRIGGER set_public_uploads_updated_at BEFORE UPDATE ON public.uploads FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
COMMENT ON TRIGGER set_public_uploads_updated_at ON public.uploads IS 'trigger to set value of column "updated_at" to current timestamp on row update';

ALTER TABLE ONLY public.uploads
    ADD CONSTRAINT uploads_artist_id_fkey FOREIGN KEY (artist_id) REFERENCES public.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT;
