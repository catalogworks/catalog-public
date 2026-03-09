CREATE OR REPLACE FUNCTION public.notify_table_changes()
RETURNS trigger AS $$
DECLARE
    channel_name text;
    record_data jsonb;
    old_record_data jsonb;
BEGIN
    channel_name := TG_ARGV[0];
    
    -- Convert NEW row to JSON
    record_data := CASE WHEN TG_OP = 'DELETE' THEN NULL ELSE row_to_json(NEW) END;
    
    -- Convert OLD row to JSON  
    old_record_data := CASE WHEN TG_OP = 'INSERT' THEN NULL ELSE row_to_json(OLD) END;
    
    -- Truncate description in NEW record if needed
    IF record_data IS NOT NULL AND record_data ? 'description' THEN
        IF length(record_data->>'description') > 1500 THEN
            record_data := jsonb_set(
                record_data, 
                '{description}', 
                to_jsonb(left(record_data->>'description', 1500))
            );
        END IF;
    END IF;
    
    -- Truncate description in OLD record if needed
    IF old_record_data IS NOT NULL AND old_record_data ? 'description' THEN
        IF length(old_record_data->>'description') > 1500 THEN
            old_record_data := jsonb_set(
                old_record_data, 
                '{description}', 
                to_jsonb(left(old_record_data->>'description', 1500))
            );
        END IF;
    END IF;

    PERFORM pg_notify(
        channel_name,
        json_build_object(
            'operation', TG_OP,
            'record', record_data,
            'old_record', old_record_data,
            'table', TG_TABLE_NAME
        )::text
    );

    RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
END;
$$ LANGUAGE plpgsql;