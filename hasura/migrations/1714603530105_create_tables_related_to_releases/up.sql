

CREATE TABLE "public"."release_types" ("value" text NOT NULL, "description" text, PRIMARY KEY ("value") , UNIQUE ("value"));COMMENT ON TABLE "public"."release_types" IS E'various types of releases (album, single etc) as an enum table';

INSERT INTO "public"."release_types" (value, description) VALUES
('Album', 'An album release'),
('Single', 'A single track release'),
('EP', 'An extended play release');

CREATE TABLE "public"."releases" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "creator_id" text NOT NULL, "title" text NOT NULL, "description" text, "type" text NOT NULL, "release_date" timestamptz NOT NULL DEFAULT now(), "short_url" text NOT NULL, "artwork_uri" text NOT NULL, "is_hidden_by_catalog" boolean NOT NULL DEFAULT false, "is_hidden_by_artist" boolean NOT NULL DEFAULT true, "created_at" timestamptz NOT NULL DEFAULT now(), "updated_at" timestamptz NOT NULL DEFAULT now(), "tracks_updated_at" timestamptz NOT NULL DEFAULT now(),  PRIMARY KEY ("id") , FOREIGN KEY ("creator_id") REFERENCES "public"."users"("id") ON UPDATE restrict ON DELETE cascade, UNIQUE ("id"));COMMENT ON TABLE "public"."releases" IS E'represents releases as entities that group tracks together';
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE "public"."release_tracks" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "release_id" uuid NOT NULL, "track_id" uuid NOT NULL, "order" integer NOT NULL, PRIMARY KEY ("id") , FOREIGN KEY ("track_id") REFERENCES "public"."tracks"("id") ON UPDATE restrict ON DELETE cascade, FOREIGN KEY ("release_id") REFERENCES "public"."releases"("id") ON UPDATE restrict ON DELETE cascade, UNIQUE ("release_id", "track_id"));COMMENT ON TABLE "public"."release_tracks" IS E'maps tracks to releases in a many to many relationship';
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE "public"."release_tags" ("release_id" uuid NOT NULL, "tag_id" uuid NOT NULL, PRIMARY KEY ("tag_id","release_id") , FOREIGN KEY ("release_id") REFERENCES "public"."releases"("id") ON UPDATE restrict ON DELETE cascade, FOREIGN KEY ("tag_id") REFERENCES "public"."tags"("id") ON UPDATE restrict ON DELETE cascade);COMMENT ON TABLE "public"."release_tags" IS E'tags that apply to all tracks in a release';

CREATE OR REPLACE FUNCTION update_tracks_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    -- Update the tracks_updated_at column to the current timestamp
    UPDATE releases
    SET tracks_updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.release_id; -- 'release_id' is the reference in release_tracks

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_tracks_timestamp
AFTER INSERT OR UPDATE
ON release_tracks
FOR EACH ROW
EXECUTE FUNCTION update_tracks_timestamp();

CREATE OR REPLACE FUNCTION update_releases_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    -- Update the updated_at column to the current timestamp
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_releases_timestamp
BEFORE UPDATE
ON releases
FOR EACH ROW
EXECUTE FUNCTION update_releases_timestamp();

alter table "public"."releases" add constraint "max_description_length" check (char_length(description) <= 1000);

alter table "public"."releases" add constraint "max_title_length" check (char_length(title) <= 100);

alter table "public"."releases" add constraint "min_title_length" check (char_length(title) >= 1);
