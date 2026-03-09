delete from track_signatures where created_at <= '2024-06-12T15:04:57.901217+00:00';

alter table "public"."track_signatures" drop column "signed_token_data" cascade;

alter table "public"."track_signatures" add column "signed_token_data" jsonb
 not null;

alter table "public"."collection_signatures" drop column "signed_token_data" cascade;

alter table "public"."collection_signatures" add column "signed_token_data" jsonb
 not null;
