CREATE TABLE "public"."splits_creation" (
    "split_address" text NOT NULL,
    "owner" text NOT NULL,
    "creator" text NOT NULL,
    "salt" text NOT NULL,
    "split" jsonb NOT NULL,
    "transaction_hash" text,
    "created_at" timestamptz NOT NULL DEFAULT now(),
    "chain_id" integer NOT NULL,
    PRIMARY KEY ("split_address")
);COMMENT ON TABLE "public"."splits_creation" IS E'stores data needed to lazily create splits';

