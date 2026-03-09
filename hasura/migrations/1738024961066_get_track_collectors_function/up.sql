CREATE OR REPLACE FUNCTION public.get_track_collectors(track_row tracks)
RETURNS SETOF users AS $$
    -- Get collectors from foreign_cosign_token_purchases
    (SELECT DISTINCT u.*
    FROM users u
    INNER JOIN foreign_cosign_token_purchases fctp
        ON fctp.recipient = u.id
    WHERE 
        fctp.l1_token_address = track_row.contract_address
        AND fctp.l1_token_id = track_row.nft_id)
    
    UNION
    
    -- Get collectors from foreign_cr_token_purchases
    (SELECT DISTINCT u.*
    FROM users u
    INNER JOIN foreign_cr_token_purchases fcrtp
        ON fcrtp.recipient = u.id
    WHERE 
        fcrtp.chain_id = track_row.chain_id
        AND fcrtp.contract_address = track_row.contract_address
        AND fcrtp.token_id = track_row.nft_id);
$$ LANGUAGE sql STABLE;