
alter table "public"."tracks" drop constraint "tracks_nft_address_key";
alter table "public"."tracks" add constraint "tracks_nft_id_contract_address_key" unique ("nft_id", "contract_address");

alter table "public"."releases" drop column "album_id" cascade;

alter table "public"."releases" add column "album_id" text
 null;
