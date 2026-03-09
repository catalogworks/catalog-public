ALTER TABLE "public"."tracks" DROP COLUMN "release_date";

ALTER TABLE "public"."tracks" DROP COLUMN "price";

ALTER TABLE "public"."tracks" DROP COLUMN "arweave_tx_id_metadata";

ALTER TABLE "public"."tracks" DROP COLUMN "arweave_tx_id_compressed_audio";

ALTER TABLE "public"."tracks" DROP COLUMN "arweave_tx_id_lossless_audio";

ALTER TABLE "public"."tracks" DROP COLUMN "arweave_tx_id_artwork";

ALTER TABLE "public"."tracks" DROP COLUMN "chain_id";

alter table "public"."tracks" alter column "contract_address" set not null;

alter table "public"."tracks" alter column "ipfs_hash_lossy_artwork" set not null;

alter table "public"."tracks" alter column "ipfs_hash_lossy_audio" set not null;

alter table "public"."tracks" alter column "nft_content_hash" set not null;

alter table "public"."tracks" alter column "nft_metadata_hash" set not null;

alter table "public"."tracks" alter column "ipfs_hash_metadata" set not null;

alter table "public"."tracks" alter column "ipfs_hash_audio" set not null;

alter table "public"."tracks" alter column "ipfs_hash_artwork" set not null;


comment on column "public"."track_signatures"."creator_id" is E'data needed to lazy mint tokens using signatures';
alter table "public"."track_signatures"
  add constraint "track_signatures_creator_id_fkey"
  foreign key (creator_id)
  references "public"."users"
  (id) on update restrict on delete cascade;
alter table "public"."track_signatures" alter column "creator_id" drop not null;
alter table "public"."track_signatures" add column "creator_id" text;

alter table "public"."collection_signatures" rename column "signed_token_data" to "data";

DROP TABLE "public"."track_signatures";

ALTER TABLE "public"."collection_signatures" DROP COLUMN "updated_at";

ALTER TABLE "public"."collection_signatures" DROP COLUMN "created_at";

DROP TABLE "public"."collection_signatures";

ALTER TABLE "public"."tracks" DROP COLUMN "is_hidden_by_catalog";

DROP TABLE "public"."collaborators";

DROP TABLE "public"."collaborator_types";
