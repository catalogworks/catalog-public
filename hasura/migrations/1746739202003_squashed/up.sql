
CREATE  INDEX "draft_releases_short_url_idx" on
  "public"."draft_releases" using btree ("short_url");

CREATE  INDEX "draft_releases_chain_id_idx" on
  "public"."draft_releases" using btree ("chain_id");

CREATE  INDEX "draft_releases_title_idx" on
  "public"."draft_releases" using btree ("title");

CREATE  INDEX "draft_tracks_short_url_idx" on
  "public"."draft_tracks" using btree ("short_url");

CREATE  INDEX "draft_tracks_slug_idx" on
  "public"."draft_tracks" using btree ("slug");

CREATE  INDEX "draft_tracks_chain_id_idx" on
  "public"."draft_tracks" using btree ("chain_id");
