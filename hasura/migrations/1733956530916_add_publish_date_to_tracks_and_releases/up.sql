alter table "public"."releases" add column "publish_date" timestamptz null;
comment on column "public"."releases"."publish_date" is E'timestamp when the release was made public';

alter table "public"."tracks" add column "publish_date" timestamptz null;
comment on column "public"."tracks"."publish_date" is E'timestamp when the track was made public';