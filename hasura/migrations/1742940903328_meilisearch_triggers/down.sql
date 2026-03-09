-- drop triggers
DROP TRIGGER IF EXISTS users_insert_trigger ON public.users;
DROP TRIGGER IF EXISTS users_update_trigger ON public.users;
DROP TRIGGER IF EXISTS users_delete_trigger ON public.users;
DROP TRIGGER IF EXISTS releases_insert_trigger ON public.releases;
DROP TRIGGER IF EXISTS releases_update_trigger ON public.releases;
DROP TRIGGER IF EXISTS releases_delete_trigger ON public.releases;
DROP TRIGGER IF EXISTS tracks_insert_trigger ON public.tracks;
DROP TRIGGER IF EXISTS tracks_update_trigger ON public.tracks;
DROP TRIGGER IF EXISTS tracks_delete_trigger ON public.tracks;
DROP TRIGGER IF EXISTS tags_insert_trigger ON public.tags;
DROP TRIGGER IF EXISTS tags_update_trigger ON public.tags;
DROP TRIGGER IF EXISTS tags_delete_trigger ON public.tags;

-- Drop function
DROP FUNCTION IF EXISTS public.notify_table_changes();