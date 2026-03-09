-- Rename back the constraints
ALTER TABLE public.playlists RENAME CONSTRAINT playlists_slug_key TO spaces_slug_key;
ALTER TABLE public.playlists RENAME CONSTRAINT playlists_pkey TO spaces_pkey;
