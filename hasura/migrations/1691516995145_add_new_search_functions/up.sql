-- Enable pg_trgm extension if not already enabled
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE OR REPLACE FUNCTION public.search_artists(search text) RETURNS SETOF users LANGUAGE sql STABLE AS $$
SELECT *
FROM users
WHERE "isArtist" = true
  AND (name ILIKE search || '%'
    OR handle ILIKE search || '%'
    OR id::text ILIKE search || '%')
ORDER BY similarity(name || ' ' || handle || ' ' || id, search) DESC
LIMIT 5;
$$;


CREATE OR REPLACE FUNCTION public.search_users(search text) RETURNS SETOF users LANGUAGE sql STABLE AS $$
SELECT *
FROM users
WHERE "isArtist" = false
  AND (name ILIKE search || '%'
    OR handle ILIKE search || '%'
    OR id::text ILIKE search || '%')
ORDER BY similarity(name || ' ' || handle || ' ' || id, search) DESC
LIMIT 5;
$$;


CREATE OR REPLACE FUNCTION public.search_playlists(search text) RETURNS SETOF playlists LANGUAGE sql STABLE AS $$
SELECT playlists.*
FROM playlists
JOIN users AS creator ON playlists.creator_id = creator.id
WHERE playlists.title ILIKE search || '%' 
  OR playlists.description ILIKE search || '%' 
  OR playlists.creator_id::text ILIKE search || '%'
  OR creator.name ILIKE search || '%'
  OR creator.handle ILIKE search || '%'
ORDER BY similarity(playlists.title || ' ' || playlists.description, search) DESC
LIMIT 5;
$$;

CREATE OR REPLACE FUNCTION public.search_tracks2(search text) RETURNS SETOF tracks LANGUAGE sql STABLE AS $$
SELECT tracks.*
FROM tracks
JOIN users AS artist ON tracks.artist_id = artist.id
WHERE tracks.title ILIKE search || '%'
   OR tracks.description ILIKE search || '%'
   OR tracks.artist_id::text ILIKE search || '%'
   OR artist.name ILIKE search || '%'
   OR artist.handle ILIKE search || '%'
ORDER BY similarity(tracks.title || ' ' || tracks.description || ' ' || tracks.artist_id, search) DESC
LIMIT 5;
$$;
