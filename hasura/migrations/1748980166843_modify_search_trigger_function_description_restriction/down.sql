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