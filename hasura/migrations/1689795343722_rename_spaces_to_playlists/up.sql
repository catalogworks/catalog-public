-- Rename tables
ALTER TABLE public.spaces RENAME TO playlists;
ALTER TABLE public.spaces_tracks RENAME TO playlists_tracks;
ALTER TABLE public.spaces_users RENAME TO playlists_users;
ALTER TABLE public.space_types RENAME TO playlist_types;

-- Rename foreign keys
ALTER TABLE public.playlists_tracks RENAME CONSTRAINT spaces_tracks_space_id_fkey TO playlists_tracks_playlist_id_fkey;
ALTER TABLE public.playlists_users RENAME CONSTRAINT spaces_users_space_id_fkey TO playlists_users_playlist_id_fkey;
ALTER TABLE public.playlists RENAME CONSTRAINT spaces_type_fkey TO playlists_type_fkey;

-- Rename columns
ALTER TABLE public.playlists_tracks RENAME COLUMN space_id TO playlist_id;
ALTER TABLE public.playlists_users RENAME COLUMN space_id TO playlist_id;

-- Rename triggers
ALTER TRIGGER set_public_spaces_updated_at ON public.playlists RENAME TO set_public_playlists_updated_at;

-- Update comments
COMMENT ON COLUMN public.playlists.slug IS 'DO NOT UPDATE!!';
COMMENT ON TRIGGER set_public_playlists_updated_at ON public.playlists IS 'trigger to set value of column "updated_at" to current timestamp on row update';
