
CREATE TABLE "public"."release_collaborators" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "release_id" uuid NOT NULL, "collaborator_id" text NOT NULL, "type" text NOT NULL, PRIMARY KEY ("id") , FOREIGN KEY ("release_id") REFERENCES "public"."releases"("id") ON UPDATE restrict ON DELETE cascade, FOREIGN KEY ("collaborator_id") REFERENCES "public"."users"("id") ON UPDATE restrict ON DELETE cascade, FOREIGN KEY ("type") REFERENCES "public"."collaborator_types"("value") ON UPDATE restrict ON DELETE cascade, UNIQUE ("id"));COMMENT ON TABLE "public"."release_collaborators" IS E'maps relationship between releases and collaborators';
CREATE EXTENSION IF NOT EXISTS pgcrypto;

alter table "public"."releases" add column "price" numeric
 not null;

alter table "public"."releases" add column "genre" uuid
 null;

alter table "public"."releases"
  add constraint "releases_genre_fkey"
  foreign key ("genre")
  references "public"."tags"
  ("id") on update restrict on delete cascade;

alter table "public"."releases" add column "label" text
 null;
