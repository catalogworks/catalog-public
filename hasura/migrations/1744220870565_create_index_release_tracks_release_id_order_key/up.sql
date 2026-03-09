CREATE  INDEX "release_tracks_release_id_order_key" on
  "public"."release_tracks" using btree ("release_id", "order");
