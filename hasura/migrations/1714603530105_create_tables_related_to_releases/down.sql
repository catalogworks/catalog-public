
alter table "public"."releases" drop constraint "min_title_length";

alter table "public"."releases" drop constraint "max_title_length";

alter table "public"."releases" drop constraint "max_description_length";

DROP TABLE "public"."release_tags";

DROP TABLE "public"."release_tracks";

DROP TABLE "public"."releases";

DELETE FROM "public"."release_types";

DROP TABLE "public"."release_types";
