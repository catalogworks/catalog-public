SET check_function_bodies = false;
CREATE FUNCTION public.refresh_materialized_view() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
  BEGIN
  REFRESH MATERIALIZED VIEW tracks_artists;
  RETURN NULL;
  END;
  $$;
CREATE TABLE public.tags (
    name text NOT NULL,
    id uuid DEFAULT public.gen_random_uuid() NOT NULL
);
CREATE FUNCTION public.search_tags(search text) RETURNS SETOF public.tags
    LANGUAGE sql STABLE
    AS $$ 	
SELECT   * 	
FROM     tags 	
WHERE    search <% ( NAME ) 	
ORDER BY similarity(search, ( NAME )) DESC limit 10; 	
$$;
CREATE TABLE public.tracks (
    id uuid DEFAULT public.gen_random_uuid() NOT NULL,
    artist_id text NOT NULL,
    title text NOT NULL,
    description text,
    price numeric,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    slug text NOT NULL,
    short_url text NOT NULL,
    ipfs_hash_artwork text NOT NULL,
    ipfs_hash_audio text NOT NULL,
    ipfs_hash_metadata text NOT NULL,
    nft_metadata_hash text NOT NULL,
    nft_content_hash text NOT NULL,
    nft_id text,
    duration numeric NOT NULL,
    version text NOT NULL,
    artist_fee numeric NOT NULL,
    ipfs_hash_lossy_audio text NOT NULL,
    ipfs_hash_lossy_artwork text NOT NULL,
    track_number integer,
    project_title text,
    project_notes text,
    mime_type text NOT NULL,
    private boolean DEFAULT false NOT NULL,
    contract_address text NOT NULL
);
CREATE TABLE public.users (
    name text NOT NULL,
    description text,
    background text,
    id text NOT NULL,
    updated_at timestamp with time zone DEFAULT now(),
    created_at timestamp with time zone DEFAULT now(),
    handle text NOT NULL,
    picture_uri text,
    email text,
    "isArtist" boolean DEFAULT false NOT NULL,
    "isEmailVerified" boolean DEFAULT false NOT NULL,
    "isCurator" boolean DEFAULT false NOT NULL,
    proof text[],
    accepts_system_emails boolean DEFAULT true
);
CREATE MATERIALIZED VIEW public.tracks_artists AS
 SELECT t.id AS track_id,
    t.artist_id,
    t.title,
    t.ipfs_hash_lossy_artwork,
    u.name AS artist_name,
    u.handle AS artist_handle,
    u.picture_uri AS artist_picture
   FROM (public.tracks t
     LEFT JOIN public.users u ON ((t.artist_id = u.id)))
  WITH NO DATA;
CREATE FUNCTION public.search_tracks(search text) RETURNS SETOF public.tracks_artists
    LANGUAGE sql STABLE
    AS $$
    SELECT *
    FROM tracks_artists
    WHERE
      search <% (title || ' ' || artist_name || ' ' || artist_handle )
    ORDER BY
      similarity(search, (title || artist_name || ' ' || artist_handle )) DESC
    LIMIT 5;
$$;
CREATE FUNCTION public.set_current_timestamp_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  _new record;
BEGIN
  _new := NEW;
  _new."updated_at" = NOW();
  RETURN _new;
END;
$$;
CREATE TABLE public.link_types (
    value text NOT NULL,
    comment text
);
CREATE TABLE public.links (
    id uuid DEFAULT public.gen_random_uuid() NOT NULL,
    type text NOT NULL,
    url text NOT NULL,
    user_id text NOT NULL
);
CREATE TABLE public.space_types (
    value text NOT NULL,
    description text
);
CREATE TABLE public.spaces (
    id uuid DEFAULT public.gen_random_uuid() NOT NULL,
    title text NOT NULL,
    description text,
    "isPrivate" boolean DEFAULT true NOT NULL,
    ipfs_hash_background text,
    creator_id text NOT NULL,
    ipfs_hash_cover_img text NOT NULL,
    type text NOT NULL,
    slug text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);
COMMENT ON COLUMN public.spaces.slug IS 'DO NOT UPDATE!!';
CREATE TABLE public.spaces_tracks (
    id uuid DEFAULT public.gen_random_uuid() NOT NULL,
    space_id uuid NOT NULL,
    track_id uuid NOT NULL,
    "order" integer NOT NULL
);
CREATE TABLE public.spaces_users (
    id uuid DEFAULT public.gen_random_uuid() NOT NULL,
    space_id uuid NOT NULL,
    user_id text NOT NULL
);
CREATE TABLE public.tracks_tags (
    track_id uuid NOT NULL,
    tag_id uuid NOT NULL
);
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
ALTER TABLE ONLY public.link_types
    ADD CONSTRAINT link_types_enum_pkey PRIMARY KEY (value);
ALTER TABLE ONLY public.links
    ADD CONSTRAINT links_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.space_types
    ADD CONSTRAINT space_types_pkey PRIMARY KEY (value);
ALTER TABLE ONLY public.spaces
    ADD CONSTRAINT spaces_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.spaces
    ADD CONSTRAINT spaces_slug_key UNIQUE (slug);
ALTER TABLE ONLY public.spaces_tracks
    ADD CONSTRAINT spaces_tracks_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.spaces_users
    ADD CONSTRAINT spaces_users_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.tags
    ADD CONSTRAINT tags_name_key UNIQUE (name);
ALTER TABLE ONLY public.tags
    ADD CONSTRAINT tags_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.tracks
    ADD CONSTRAINT tracks_ipfs_hash_audio_key UNIQUE (ipfs_hash_audio);
ALTER TABLE ONLY public.tracks
    ADD CONSTRAINT tracks_ipfs_hash_metadata_key UNIQUE (ipfs_hash_metadata);
ALTER TABLE ONLY public.tracks
    ADD CONSTRAINT tracks_nft_address_key UNIQUE (nft_id);
ALTER TABLE ONLY public.tracks
    ADD CONSTRAINT tracks_nft_content_hash_key UNIQUE (nft_content_hash);
ALTER TABLE ONLY public.tracks
    ADD CONSTRAINT tracks_nft_metadata_hash_key UNIQUE (nft_metadata_hash);
ALTER TABLE ONLY public.tracks
    ADD CONSTRAINT tracks_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.tracks_tags
    ADD CONSTRAINT tracks_tags_pkey PRIMARY KEY (track_id, tag_id);
ALTER TABLE ONLY public.uploads
    ADD CONSTRAINT uploads_ipfs_hash_audio_key UNIQUE (ipfs_hash_audio);
ALTER TABLE ONLY public.uploads
    ADD CONSTRAINT uploads_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.uploads
    ADD CONSTRAINT uploads_slug_key UNIQUE (slug);
ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_handle_key UNIQUE (handle);
ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);
CREATE INDEX tags_name_gin_idx ON public.tags USING gin (name public.gin_trgm_ops);
CREATE INDEX track_gin_idx ON public.tracks USING gin ((((title || ' '::text) || short_url)) public.gin_trgm_ops);
CREATE INDEX tracks_artists_gin_idx ON public.tracks_artists USING gin ((((((title || ' '::text) || artist_name) || ' '::text) || artist_handle)) public.gin_trgm_ops);
CREATE INDEX tracks_id_idx ON public.tracks USING btree (id);
CREATE UNIQUE INDEX unique_artist_short_url ON public.tracks USING btree (artist_id, short_url);
CREATE INDEX users_handle_idx ON public.users USING btree (handle);
CREATE INDEX users_id_idx ON public.users USING btree (id);
CREATE TRIGGER set_public_spaces_updated_at BEFORE UPDATE ON public.spaces FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
COMMENT ON TRIGGER set_public_spaces_updated_at ON public.spaces IS 'trigger to set value of column "updated_at" to current timestamp on row update';
CREATE TRIGGER set_public_tracks_updated_at BEFORE UPDATE ON public.tracks FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
COMMENT ON TRIGGER set_public_tracks_updated_at ON public.tracks IS 'trigger to set value of column "updated_at" to current timestamp on row update';
CREATE TRIGGER set_public_uploads_updated_at BEFORE UPDATE ON public.uploads FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
COMMENT ON TRIGGER set_public_uploads_updated_at ON public.uploads IS 'trigger to set value of column "updated_at" to current timestamp on row update';
CREATE TRIGGER set_public_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
COMMENT ON TRIGGER set_public_users_updated_at ON public.users IS 'trigger to set value of column "updated_at" to current timestamp on row update';
CREATE TRIGGER update_materialized_view AFTER INSERT ON public.tracks FOR EACH ROW EXECUTE FUNCTION public.refresh_materialized_view();
CREATE TRIGGER update_materialized_view_delete AFTER DELETE ON public.tracks FOR EACH ROW EXECUTE FUNCTION public.refresh_materialized_view();
ALTER TABLE ONLY public.links
    ADD CONSTRAINT links_type_fkey FOREIGN KEY (type) REFERENCES public.link_types(value) ON UPDATE RESTRICT ON DELETE RESTRICT;
ALTER TABLE ONLY public.links
    ADD CONSTRAINT links_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT;
ALTER TABLE ONLY public.spaces
    ADD CONSTRAINT spaces_creator_id_fkey FOREIGN KEY (creator_id) REFERENCES public.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT;
ALTER TABLE ONLY public.spaces_tracks
    ADD CONSTRAINT spaces_tracks_space_id_fkey FOREIGN KEY (space_id) REFERENCES public.spaces(id) ON UPDATE RESTRICT ON DELETE RESTRICT;
ALTER TABLE ONLY public.spaces_tracks
    ADD CONSTRAINT spaces_tracks_track_id_fkey FOREIGN KEY (track_id) REFERENCES public.tracks(id) ON UPDATE RESTRICT ON DELETE RESTRICT;
ALTER TABLE ONLY public.spaces
    ADD CONSTRAINT spaces_type_fkey FOREIGN KEY (type) REFERENCES public.space_types(value) ON UPDATE RESTRICT ON DELETE RESTRICT;
ALTER TABLE ONLY public.spaces_users
    ADD CONSTRAINT spaces_users_space_id_fkey FOREIGN KEY (space_id) REFERENCES public.spaces(id) ON UPDATE RESTRICT ON DELETE RESTRICT;
ALTER TABLE ONLY public.spaces_users
    ADD CONSTRAINT spaces_users_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT;
ALTER TABLE ONLY public.tracks
    ADD CONSTRAINT tracks_artist_id_fkey FOREIGN KEY (artist_id) REFERENCES public.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT;
ALTER TABLE ONLY public.tracks_tags
    ADD CONSTRAINT tracks_tags_tag_id_fkey FOREIGN KEY (tag_id) REFERENCES public.tags(id) ON UPDATE RESTRICT ON DELETE RESTRICT;
ALTER TABLE ONLY public.tracks_tags
    ADD CONSTRAINT tracks_tags_track_id_fkey FOREIGN KEY (track_id) REFERENCES public.tracks(id) ON UPDATE RESTRICT ON DELETE RESTRICT;
ALTER TABLE ONLY public.uploads
    ADD CONSTRAINT uploads_artist_id_fkey FOREIGN KEY (artist_id) REFERENCES public.users(id) ON UPDATE RESTRICT ON DELETE RESTRICT;
