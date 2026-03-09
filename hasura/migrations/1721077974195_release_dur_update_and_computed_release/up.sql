
alter table "public"."releases" drop constraint "max_description_length";
alter table "public"."releases" add constraint "max_description_length" check (char_length(description) <= 1500);

CREATE OR REPLACE FUNCTION public.get_release_for_track(track_row public.tracks, hasura_session json)
RETURNS SETOF public.releases
LANGUAGE sql
STABLE
AS $$
  SELECT r.*
  FROM public.release_tracks rt
  JOIN public.releases r ON rt.release_id = r.id
  WHERE rt.track_id = track_row.id
  LIMIT 1;
$$;
