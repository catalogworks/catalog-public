alter table "public"."cr_contracts" drop constraint "cr_contracts_pkey";
alter table "public"."cr_contracts"
    add constraint "cr_contracts_pkey"
    primary key ("user_id");
