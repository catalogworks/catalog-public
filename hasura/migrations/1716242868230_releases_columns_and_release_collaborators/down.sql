
ALTER TABLE "public"."releases" DROP COLUMN "label";

alter table "public"."releases" drop constraint "releases_genre_fkey";

ALTER TABLE "public"."releases" DROP COLUMN "genre";

ALTER TABLE "public"."releases" DROP COLUMN "price";

DROP TABLE "public"."release_collaborators";
