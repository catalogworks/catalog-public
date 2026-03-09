

alter table "public"."users" add column "is_label" boolean
 not null default 'false';

delete from collaborator_types where value='Producer';

CREATE OR REPLACE FUNCTION public.all_collaborators(user_row users, hasura_session json)
RETURNS SETOF users
LANGUAGE sql
STABLE
AS $function$
    -- Get unique user IDs of all collaborators through both paths
    WITH combined_collaborators AS (
        -- Get release collaborators
        SELECT DISTINCT rc.collaborator_id as user_id
        FROM releases r
        JOIN release_collaborators rc ON r.id = rc.release_id
        WHERE r.creator_id = user_row.id
        
        UNION
        
        -- Get track collaborators where user is release creator
        SELECT DISTINCT c.collaborator_id as user_id
        FROM releases r
        JOIN release_tracks rt ON r.id = rt.release_id
        JOIN collaborators c ON rt.track_id = c.track_id
        WHERE r.creator_id = user_row.id
        
        UNION
        
        -- Get collaborators where user is a release collaborator
        SELECT DISTINCT rc2.collaborator_id as user_id
        FROM release_collaborators rc1
        JOIN releases r ON rc1.release_id = r.id
        JOIN release_collaborators rc2 ON r.id = rc2.release_id
        WHERE rc1.collaborator_id = user_row.id
        
        UNION
        
        -- Get track collaborators where user is a release collaborator
        SELECT DISTINCT c.collaborator_id as user_id
        FROM release_collaborators rc
        JOIN releases r ON rc.release_id = r.id
        JOIN release_tracks rt ON r.id = rt.release_id
        JOIN collaborators c ON rt.track_id = c.track_id
        WHERE rc.collaborator_id = user_row.id
    )
    -- Get the actual user rows, excluding the user themselves
    SELECT u.*
    FROM users u
    JOIN combined_collaborators cc ON u.id = cc.user_id
    WHERE u.id != user_row.id;
$function$;
