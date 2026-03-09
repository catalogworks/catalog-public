
alter table "public"."collection_signatures" drop constraint "collection_signatures_pkey";
alter table "public"."collection_signatures"
    add constraint "collection_signatures_pkey"
    primary key ("creator_id");

-- Could not auto-generate a down migration.
-- Please write an appropriate down migration for the SQL below:
 alter table "public"."collection_signatures" drop column "chain_id";
