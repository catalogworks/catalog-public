-- Rename constraints
ALTER TABLE public.playlists RENAME CONSTRAINT spaces_slug_key TO playlists_slug_key;
ALTER TABLE public.playlists RENAME CONSTRAINT spaces_pkey TO playlists_pkey;

