CREATE OR REPLACE FUNCTION compute_playlist_duration(playlist_row playlists)
RETURNS numeric AS $$
DECLARE
    total_duration numeric;
BEGIN
    SELECT SUM(t.duration)
    INTO total_duration
    FROM tracks t
    INNER JOIN playlists_tracks pt ON pt.track_id = t.id
    WHERE pt.playlist_id = playlist_row.id; 

    RETURN COALESCE(total_duration, 0);
END;
$$ LANGUAGE plpgsql STABLE;