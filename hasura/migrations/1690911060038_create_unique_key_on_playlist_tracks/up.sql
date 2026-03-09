ALTER TABLE playlists_tracks
ADD CONSTRAINT playlists_tracks_track_id_playlist_id_key
UNIQUE (track_id, playlist_id);