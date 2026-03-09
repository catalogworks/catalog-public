
CREATE TABLE "public"."draft_releases" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "creator_id" text NOT NULL, "title" text NOT NULL, "description" text, "type" text, "release_date" timestamptz, "short_url" text, "artwork_uri" text, "is_hidden_by_catalog" boolean DEFAULT false, "is_hidden_by_artist" boolean DEFAULT true, "created_at" timestamptz NOT NULL DEFAULT now(), "updated_at" timestamptz NOT NULL DEFAULT now(), "tracks_updated_at" timestamptz DEFAULT now(), "price" numeric, "genre" uuid, "label" text, "payout_address" text, "album_id" text, "chain_id" integer DEFAULT 84532, "publish_date" timestamptz, "deleted_at" timestamptz, PRIMARY KEY ("id") , FOREIGN KEY ("creator_id") REFERENCES "public"."users"("id") ON UPDATE cascade ON DELETE cascade, FOREIGN KEY ("genre") REFERENCES "public"."tags"("id") ON UPDATE restrict ON DELETE cascade, UNIQUE ("id"));COMMENT ON TABLE "public"."draft_releases" IS E'incomplete "draft" state private releases';
CREATE EXTENSION IF NOT EXISTS pgcrypto;

alter table "public"."draft_releases" add constraint "min_title_length" check (char_length(title) >= 1);

alter table "public"."draft_releases" add constraint "max_title_length" check (char_length(title) <= 100);

alter table "public"."draft_releases" add constraint "max_description_length" check (char_length(description) <= 1500);

CREATE  INDEX "draft_releases_creator_id_idx" on
  "public"."draft_releases" using btree ("creator_id");

CREATE TABLE "public"."draft_tracks" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "artist_id" text NOT NULL, "title" text, "description" text, "created_at" timestamptz NOT NULL DEFAULT now(), "updated_at" timestamptz NOT NULL DEFAULT now(), "slug" text, "short_url" text, "ipfs_hash_artwork" text, "ipfs_hash_audio" text, "ipfs_hash_metadata" text, "nft_metadata_hash" text, "nft_content_hash" text, "nft_id" text, "duration" numeric, "version" text, "artist_fee" numeric, "ipfs_hash_lossy_audio" text, "ipfs_hash_lossy_artwork" text, "track_number" integer, "project_title" text, "project_notes" text, "mime_type" text, "private" boolean, "contract_address" text, "opted_out_of_cosigns" boolean DEFAULT false, "is_hidden_by_catalog" boolean DEFAULT false, "arweave_tx_id_artwork" text, "arweave_tx_id_lossless_audio" text, "arweave_tx_id_compressed_audio" text, "arweave_tx_id_metadata" text, "price" numeric, "release_date" timestamptz, "chain_id" integer, "bpm" numeric, "payout_address" text, "archived_album_id" text, "publish_date" timestamptz, "is_playable" boolean DEFAULT true, "deleted_at" timestamptz, PRIMARY KEY ("id") , FOREIGN KEY ("artist_id") REFERENCES "public"."users"("id") ON UPDATE restrict ON DELETE restrict);COMMENT ON TABLE "public"."draft_tracks" IS E'incomplete "draft" state private tracks';
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE "public"."draft_release_tracks" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "draft_release_id" uuid NOT NULL, "draft_track_id" uuid, "order" integer, "nonce" integer, PRIMARY KEY ("id") , FOREIGN KEY ("draft_release_id") REFERENCES "public"."draft_releases"("id") ON UPDATE restrict ON DELETE cascade, FOREIGN KEY ("draft_track_id") REFERENCES "public"."draft_tracks"("id") ON UPDATE restrict ON DELETE cascade, UNIQUE ("draft_release_id", "draft_track_id"));COMMENT ON TABLE "public"."draft_release_tracks" IS E'maps draft tracks to draft releases in many to many relationship';
CREATE EXTENSION IF NOT EXISTS pgcrypto;

alter table "public"."draft_releases" add column "splits" jsonb
 null;

alter table "public"."draft_tracks" add column "splits" jsonb
 null;

alter table "public"."draft_tracks" add column "tags" jsonb
 null;

alter table "public"."draft_releases" add column "tags" jsonb
 null;
