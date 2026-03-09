alter table "public"."users" add column "accepted_tos" boolean
 not null default 'false';
