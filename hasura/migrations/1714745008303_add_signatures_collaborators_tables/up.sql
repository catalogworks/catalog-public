
CREATE TABLE "public"."collaborator_types" ("value" text NOT NULL, "description" text, PRIMARY KEY ("value") );

CREATE TABLE "public"."collaborators" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "track_id" UUID NOT NULL, "collaborator_id" text NOT NULL, "type" text NOT NULL, PRIMARY KEY ("id") , FOREIGN KEY ("track_id") REFERENCES "public"."tracks"("id") ON UPDATE restrict ON DELETE cascade, FOREIGN KEY ("collaborator_id") REFERENCES "public"."users"("id") ON UPDATE restrict ON DELETE cascade, FOREIGN KEY ("type") REFERENCES "public"."collaborator_types"("value") ON UPDATE restrict ON DELETE cascade, UNIQUE ("id"));COMMENT ON TABLE "public"."collaborators" IS E'maps relationship between tracks and collaborators';
CREATE EXTENSION IF NOT EXISTS pgcrypto;

alter table "public"."tracks" add column "is_hidden_by_catalog" boolean
 not null default 'false';

CREATE TABLE "public"."collection_signatures" ("creator_id" text NOT NULL, "signature" text NOT NULL, "signed_token_data" text NOT NULL, "created_at" timestamptz NOT NULL DEFAULT now(), "updated_at" timestamptz NOT NULL DEFAULT now(), "transaction_hash" text, PRIMARY KEY ("creator_id") , FOREIGN KEY ("creator_id") REFERENCES "public"."users"("id") ON UPDATE restrict ON DELETE cascade, UNIQUE ("creator_id"));COMMENT ON TABLE "public"."collection_signatures" IS E'signatures for lazily creating 1155 collections on behalf of an artist';

CREATE TABLE "public"."track_signatures" ("track_id" uuid NOT NULL, "signature" text NOT NULL, "signed_token_data" text NOT NULL, "created_at" timestamptz NOT NULL DEFAULT now(), "updated_at" timestamptz NOT NULL DEFAULT now(), "transaction_hash" text, PRIMARY KEY ("track_id") , FOREIGN KEY ("track_id") REFERENCES "public"."tracks"("id") ON UPDATE restrict ON DELETE cascade, UNIQUE ("track_id"));COMMENT ON TABLE "public"."track_signatures" IS E'data needed to lazy mint tokens using signatures';

alter table "public"."tracks" alter column "ipfs_hash_artwork" drop not null;

alter table "public"."tracks" alter column "ipfs_hash_audio" drop not null;

alter table "public"."tracks" alter column "ipfs_hash_metadata" drop not null;

alter table "public"."tracks" alter column "nft_metadata_hash" drop not null;

alter table "public"."tracks" alter column "nft_content_hash" drop not null;

alter table "public"."tracks" alter column "ipfs_hash_lossy_audio" drop not null;

alter table "public"."tracks" alter column "ipfs_hash_lossy_artwork" drop not null;

alter table "public"."tracks" alter column "contract_address" drop not null;

alter table "public"."tracks" add column "arweave_tx_id_artwork" text
 null;

alter table "public"."tracks" add column "arweave_tx_id_lossless_audio" text
 null;

alter table "public"."tracks" add column "arweave_tx_id_compressed_audio" text
 null;

alter table "public"."tracks" add column "arweave_tx_id_metadata" text
 null;

alter table "public"."tracks" add column "price" numeric
 null;

alter table "public"."tracks" add column "release_date" timestamptz
 null default now();

CREATE OR REPLACE FUNCTION update_signatures_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_collection_signatures_updated_at_before_update
BEFORE UPDATE ON public.collection_signatures
FOR EACH ROW
EXECUTE FUNCTION update_signatures_updated_at_column();

CREATE TRIGGER set_track_signatures_updated_at_before_update
BEFORE UPDATE ON public.track_signatures
FOR EACH ROW
EXECUTE FUNCTION update_signatures_updated_at_column();

INSERT INTO "public"."collaborator_types" (value, description) VALUES
('Artist', 'Artist of a track'),
('Producer', 'Producer of a track');

alter table "public"."tracks" add column "chain_id" integer
 null;
