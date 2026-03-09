alter table "public"."users" add column "is_dev" boolean
 not null default 'false';
COMMENT ON COLUMN "public"."users"."is_dev" IS 'Flags accounts that are exclusively used for development purposes';
