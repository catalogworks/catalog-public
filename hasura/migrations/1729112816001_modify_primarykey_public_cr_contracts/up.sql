BEGIN TRANSACTION;
ALTER TABLE "public"."cr_contracts" DROP CONSTRAINT "cr_contracts_pkey";

ALTER TABLE "public"."cr_contracts"
    ADD CONSTRAINT "cr_contracts_pkey" PRIMARY KEY ("user_id", "chain_id");
COMMIT TRANSACTION;
