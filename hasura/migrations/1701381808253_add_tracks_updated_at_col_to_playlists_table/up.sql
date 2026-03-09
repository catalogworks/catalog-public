ALTER TABLE playlists
ADD COLUMN tracks_updated_at timestamp with time zone DEFAULT now() NOT NULL;