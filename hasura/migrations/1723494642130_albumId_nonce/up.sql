
alter table "public"."releases" add column "album_id" integer
 null;

alter table "public"."collection_signatures" add column "nonce" integer
 null;
