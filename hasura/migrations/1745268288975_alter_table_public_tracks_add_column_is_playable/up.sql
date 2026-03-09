alter table "public"."tracks" add column "is_playable" Boolean not null default 'true';
comment on column "public"."tracks"."is_playable" is E'whether or not a purchase is required to listen';
