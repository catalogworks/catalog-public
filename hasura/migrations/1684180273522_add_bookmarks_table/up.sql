CREATE TABLE public.bookmarks (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    track_id uuid NOT NULL,
    user_id text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now(),
    deleted_at timestamp with time zone
);

ALTER TABLE ONLY public.bookmarks
    ADD CONSTRAINT bookmarks_pkey PRIMARY KEY (id);

CREATE TRIGGER set_public_bookmarks_updated_at BEFORE UPDATE ON public.bookmarks FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
COMMENT ON TRIGGER set_public_bookmarks_updated_at ON public.bookmarks IS 'trigger to set value of column updated_at to current timestamp on row update';

ALTER TABLE ONLY public.bookmarks
    ADD CONSTRAINT bookmarks_track_id_fkey FOREIGN KEY (track_id) REFERENCES public.tracks(id) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE ONLY public.bookmarks
    ADD CONSTRAINT bookmarks_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;

CREATE OR REPLACE FUNCTION public.migrate_bookmarks(p_old_user_id text, p_new_user_id text)
RETURNS SETOF bookmarks AS $$
BEGIN
  -- Migrate bookmarks from the old user to the new user
  UPDATE bookmarks
  SET user_id = p_new_user_id
  WHERE user_id = p_old_user_id;

  RETURN QUERY SELECT * FROM bookmarks WHERE user_id = p_new_user_id;
END;
$$ LANGUAGE plpgsql VOLATILE;
