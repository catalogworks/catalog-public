alter table "public"."releases" add column "theme" jsonb
 null;
COMMENT ON COLUMN "public"."releases"."theme" IS 'Extendable custom theme data for record pages';
