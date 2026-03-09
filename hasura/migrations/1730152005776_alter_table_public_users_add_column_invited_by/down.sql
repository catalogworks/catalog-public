alter table "public"."users" drop constraint "users_invited_by_fkey";
alter table "public"."users" drop column "invited_by";
