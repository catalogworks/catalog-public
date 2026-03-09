

CREATE  INDEX "cr_contracts_contract_address_idx" on
  "public"."cr_contracts" using btree ("contract_address");

CREATE  INDEX "tracks_nft_id_idx" on
  "public"."tracks" using btree ("nft_id");

CREATE  INDEX "releases_album_id_idx" on
  "public"."releases" using btree ("album_id");

CREATE  INDEX "cr_contracts_chainid_idx" on
  "public"."cr_contracts" using btree ("chain_id");

CREATE  INDEX "release_tracks_track_id_idx" on
  "public"."release_tracks" using btree ("track_id");

CREATE  INDEX "releases_creator_id_idx" on
  "public"."releases" using btree ("creator_id");

CREATE  INDEX "releases_type_idx" on
  "public"."releases" using btree ("type");

CREATE  INDEX "releases_genre_idx" on
  "public"."releases" using btree ("genre");

CREATE  INDEX "cr_contracts_user_id_idx" on
  "public"."cr_contracts" using btree ("user_id");

CREATE  INDEX "track_nft_id_contract_chain" on
  "public"."tracks" using btree ("contract_address", "nft_id", "chain_id");

CREATE  INDEX "tracks_tag_idx" on
  "public"."tracks_tags" using btree ("tag_id");

CREATE  INDEX "release_tags_tag_idx" on
  "public"."release_tags" using btree ("tag_id");


CREATE  INDEX "release_collaborators_release_id_idx" on
  "public"."release_collaborators" using btree ("release_id");

CREATE  INDEX "release_collaborators_user_id_idx" on
  "public"."release_collaborators" using btree ("collaborator_id");

CREATE  INDEX "collaborators_track_id_idx" on
  "public"."collaborators" using btree ("track_id");

CREATE  INDEX "collaborators_user_id_idx" on
  "public"."collaborators" using btree ("collaborator_id");
