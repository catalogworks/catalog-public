CREATE OR REPLACE FUNCTION public.is_release_live(release_row releases, hasura_session json)
RETURNS boolean
LANGUAGE plpgsql
STABLE
AS $function$
BEGIN
    RETURN COALESCE(release_row.release_date <= now(), false);
END;
$function$;
