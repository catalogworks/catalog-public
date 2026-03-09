-- Rename back the triggers
ALTER TRIGGER set_public_playlists_updated_at ON public.playlists RENAME TO set_public_spaces_updated_at;

-- Rename back the columns
ALTER TABLE public.playlists_tracks RENAME COLUMN playlist_id TO space_id;
ALTER TABLE public.playlists_users RENAME COLUMN playlist_id TO space_id;

-- Rename back the foreign keys
ALTER TABLE public.playlists_tracks RENAME CONSTRAINT playlists_tracks_playlist_id_fkey TO spaces_tracks_space_id_fkey;
ALTER TABLE public.playlists_users RENAME CONSTRAINT playlists_users_playlist_id_fkey TO spaces_users_space_id_fkey;
ALTER TABLE public.playlists RENAME CONSTRAINT playlists_type_fkey TO spaces_type_fkey;

-- Rename back the tables
ALTER TABLE public.playlist_types RENAME TO space_types;
ALTER TABLE public.playlists_users RENAME TO spaces_users;
ALTER TABLE public.playlists_tracks RENAME TO spaces_tracks;
ALTER TABLE public.playlists RENAME TO spaces;

-- Update back the comments
COMMENT ON COLUMN public.spaces.slug IS 'DO NOT UPDATE!!';
COMMENT ON TRIGGER set_public_spaces_updated_at ON public.spaces IS 'trigger to set value of column "updated_at" to current timestamp on row update';
