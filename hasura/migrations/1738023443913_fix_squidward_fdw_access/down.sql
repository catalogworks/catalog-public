-- First drop the dependent views
DROP VIEW IF EXISTS foreign_cosign_token_purchases;
DROP VIEW IF EXISTS foreign_cr_token_purchases;
DROP VIEW IF EXISTS foreign_cr_album_purchases;

-- Drop the imported foreign tables
DROP FOREIGN TABLE IF EXISTS cosign_token_purchased_with_computed;
DROP FOREIGN TABLE IF EXISTS cr_album_purchased;
DROP FOREIGN TABLE IF EXISTS cr_token_purchased;

-- Drop the PUBLIC user mapping
DROP USER MAPPING IF EXISTS FOR PUBLIC SERVER squidward_foreign;

-- Recreate the original user mapping for CURRENT_USER
CREATE USER MAPPING FOR CURRENT_USER
    SERVER squidward_foreign
    OPTIONS (
        user 'squidward_fdw_read',
        password 'BmP643RpqmxkwGdmPxYEssdisZC2C4Yv'
    );

-- Re-import the foreign schema
IMPORT FOREIGN SCHEMA public
    LIMIT TO (cosign_token_purchased_with_computed, cr_album_purchased, cr_token_purchased)
    FROM SERVER squidward_foreign
    INTO public;

-- Recreate the views
CREATE VIEW foreign_cr_album_purchases AS
    SELECT
        id,
        chain_id,
        contract_address,
        album_id,
        buyer,
        recipient,
        purchased_at_tx_hash,
        purchased_at_timestamp,
        purchased_at_block_number
    FROM cr_album_purchased;

CREATE VIEW foreign_cr_token_purchases AS
    SELECT
        id,
        chain_id,
        contract_address,
        token_id,
        "from",
        recipient,
        purchased_at_tx_hash,
        purchased_at_timestamp,
        purchased_at_block_number
    FROM cr_token_purchased;

CREATE VIEW foreign_cosign_token_purchases AS
    SELECT
        id,
        chain_id,
        cosign_contract_address,
        cosign_token_id,
        "from",
        buyer,
        recipient,
        purchased_at_tx_hash,
        purchased_at_timestamp,
        purchased_at_block_number,
        l1_token_id,
        l1_token_address
    FROM cosign_token_purchased_with_computed;