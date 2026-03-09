
DROP FUNCTION IF EXISTS public.get_release_for_track(public.tracks, json);

alter table "public"."releases" drop constraint "max_description_length";
alter table "public"."releases" add constraint "max_description_length" check (CHECK (char_length(description) <= 1000));
