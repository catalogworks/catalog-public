alter table "public"."releases" add constraint "releases_creator_id_private_url_key" unique ("creator_id", "private_url");
