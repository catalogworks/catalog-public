-- add fdw extension
CREATE EXTENSION IF NOT EXISTS postgres_fdw;

CREATE SERVER squidward_foreign
    FOREIGN DATA WRAPPER postgres_fdw
    OPTIONS (
        host 'roundhouse.proxy.rlwy.net',
        port '45461',
        dbname 'railway'
    );

CREATE USER MAPPING FOR CURRENT_USER
    SERVER squidward_foreign
    OPTIONS (
        user 'squidward_fdw_read',
        password 'BmP643RpqmxkwGdmPxYEssdisZC2C4Yv'
    );

IMPORT FOREIGN SCHEMA public
    LIMIT TO (cosign_token_purchased_with_computed, cr_album_purchased, cr_token_purchased)
    FROM SERVER squidward_foreign
    INTO public;

-- views for tables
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


