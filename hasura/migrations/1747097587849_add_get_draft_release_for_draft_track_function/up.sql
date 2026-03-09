CREATE OR REPLACE FUNCTION public.get_draft_release_for_draft_track(track_row draft_tracks, hasura_session json)
 RETURNS SETOF draft_releases
 LANGUAGE sql
 STABLE
AS $function$
  SELECT r.*
  FROM public.draft_release_tracks rt
  JOIN public.draft_releases r ON rt.draft_release_id = r.id
  WHERE rt.draft_track_id = track_row.id
  LIMIT 1;
$function$;
