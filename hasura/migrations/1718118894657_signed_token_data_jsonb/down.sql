alter table "public"."collection_signatures" drop column "signed_token_data" cascade;

comment on column "public"."collection_signatures"."signed_token_data" is E'signatures for lazily creating 1155 collections on behalf of an artist';
alter table "public"."collection_signatures" alter column "signed_token_data" drop not null;
alter table "public"."collection_signatures" add column "signed_token_data" text;

alter table "public"."track_signatures" drop column "signed_token_data" cascade;

comment on column "public"."track_signatures"."signed_token_data" is E'data needed to lazy mint tokens using signatures';
alter table "public"."track_signatures" alter column "signed_token_data" drop not null;
alter table "public"."track_signatures" add column "signed_token_data" text;
