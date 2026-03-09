

DROP TABLE "public"."draft_release_tracks";

DROP TABLE "public"."draft_tracks";

DROP INDEX IF EXISTS "public"."draft_releases_creator_id_idx";

alter table "public"."draft_releases" drop constraint "max_description_length";

alter table "public"."draft_releases" drop constraint "max_title_length";

alter table "public"."draft_releases" drop constraint "min_title_length";

DROP TABLE "public"."draft_releases";
