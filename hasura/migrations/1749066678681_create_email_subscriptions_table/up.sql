
CREATE TABLE "public"."email_subscriptions" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "subscriber_id" text NOT NULL, "subscribing_id" text NOT NULL, "created_at" timestamptz NOT NULL DEFAULT now(), PRIMARY KEY ("id") , FOREIGN KEY ("subscriber_id") REFERENCES "public"."users"("id") ON UPDATE cascade ON DELETE cascade, FOREIGN KEY ("subscribing_id") REFERENCES "public"."users"("id") ON UPDATE cascade ON DELETE cascade, UNIQUE ("id"), UNIQUE ("subscriber_id", "subscribing_id"));
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE  INDEX "email_subscriptions_subscribing_idx" on
  "public"."email_subscriptions" using btree ("subscribing_id");
