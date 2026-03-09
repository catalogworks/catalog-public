CREATE OR REPLACE FUNCTION public.get_release_collectors(release_row releases)
RETURNS SETOF users AS $$
    SELECT DISTINCT u.*
    FROM users u
    INNER JOIN foreign_cr_album_purchases fap 
        ON fap.recipient = u.id
    WHERE 
        fap.chain_id = release_row.chain_id
        AND fap.album_id = release_row.album_id;
$$ LANGUAGE sql STABLE;