
alter table "public"."collection_signatures" add column "chain_id" integer
 null default '84532';

BEGIN TRANSACTION;
ALTER TABLE "public"."collection_signatures" DROP CONSTRAINT "collection_signatures_pkey";

ALTER TABLE "public"."collection_signatures"
    ADD CONSTRAINT "collection_signatures_pkey" PRIMARY KEY ("creator_id", "chain_id");
COMMIT TRANSACTION;
