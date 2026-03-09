CREATE OR REPLACE FUNCTION public.compute_release_duration(release_row releases)
RETURNS numeric AS $$
  SELECT COALESCE(SUM(t.duration), 0)
  FROM releases r
  JOIN release_tracks rt ON rt.release_id = r.id
  JOIN tracks t ON t.id = rt.track_id
  WHERE r.id = release_row.id;
$$
LANGUAGE sql STABLE;
