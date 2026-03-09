alter table "public"."tracks" alter column "price" drop not null;
alter table "public"."tracks" add column "price" numeric;
