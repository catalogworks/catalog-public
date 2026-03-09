-- generic notification function
CREATE OR REPLACE FUNCTION public.notify_table_changes()
RETURNS trigger AS $$
DECLARE
    channel_name text;
BEGIN
    -- get channel name from TG_ARGV 
    channel_name := TG_ARGV[0];

    PERFORM pg_notify(
        channel_name,
        json_build_object(
            'operation', TG_OP,
            'record', CASE WHEN TG_OP = 'DELETE' THEN NULL ELSE row_to_json(NEW) END,
            'old_record', CASE WHEN TG_OP = 'INSERT' THEN NULL ELSE row_to_json(OLD) END,
            'table', TG_TABLE_NAME
        )::text
    );

    RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
END;
$$ LANGUAGE plpgsql;

-- create triggers for searchable tables
-- users table
CREATE TRIGGER users_insert_trigger
AFTER INSERT ON public.users
FOR EACH ROW
EXECUTE FUNCTION public.notify_table_changes('users_changes');

CREATE TRIGGER users_update_trigger
AFTER UPDATE ON public.users
FOR EACH ROW
EXECUTE FUNCTION public.notify_table_changes('users_changes');

CREATE TRIGGER users_delete_trigger
AFTER DELETE ON public.users
FOR EACH ROW
EXECUTE FUNCTION public.notify_table_changes('users_changes');


-- releases table
CREATE TRIGGER releases_insert_trigger
AFTER INSERT ON public.releases
FOR EACH ROW
EXECUTE FUNCTION public.notify_table_changes('releases_changes');

CREATE TRIGGER releases_update_trigger
AFTER UPDATE ON public.releases
FOR EACH ROW
EXECUTE FUNCTION public.notify_table_changes('releases_changes');

CREATE TRIGGER releases_delete_trigger
AFTER DELETE ON public.releases
FOR EACH ROW
EXECUTE FUNCTION public.notify_table_changes('releases_changes');

-- tracks table
CREATE TRIGGER tracks_insert_trigger
AFTER INSERT ON public.tracks
FOR EACH ROW
EXECUTE FUNCTION public.notify_table_changes('tracks_changes');

CREATE TRIGGER tracks_update_trigger
AFTER UPDATE ON public.tracks
FOR EACH ROW
EXECUTE FUNCTION public.notify_table_changes('tracks_changes');

CREATE TRIGGER tracks_delete_trigger
AFTER DELETE ON public.tracks
FOR EACH ROW
EXECUTE FUNCTION public.notify_table_changes('tracks_changes');

-- tags table
CREATE TRIGGER tags_insert_trigger
AFTER INSERT ON public.tags
FOR EACH ROW
EXECUTE FUNCTION public.notify_table_changes('tags_changes');

CREATE TRIGGER tags_update_trigger
AFTER UPDATE ON public.tags
FOR EACH ROW
EXECUTE FUNCTION public.notify_table_changes('tags_changes');

CREATE TRIGGER tags_delete_trigger
AFTER DELETE ON public.tags
FOR EACH ROW
EXECUTE FUNCTION public.notify_table_changes('tags_changes');