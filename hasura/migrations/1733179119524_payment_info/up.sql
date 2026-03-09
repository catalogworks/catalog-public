
CREATE TABLE "public"."payment_methods" ("value" text NOT NULL, PRIMARY KEY ("value") , UNIQUE ("value"));COMMENT ON TABLE "public"."payment_methods" IS E'enum table for payment options';

insert into payment_methods (value) values ('USDC'), ('Credit/debit Card'), ('PayPal'), ('Apple Pay');

CREATE TABLE "public"."user_payment_methods" ("user_id" Text NOT NULL, "default_payment_method" text NOT NULL, "paypal_customer_id" text, "paypal_vault_id" text, PRIMARY KEY ("user_id") , FOREIGN KEY ("default_payment_method") REFERENCES "public"."payment_methods"("value") ON UPDATE restrict ON DELETE restrict, FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON UPDATE restrict ON DELETE restrict, UNIQUE ("user_id"));COMMENT ON TABLE "public"."user_payment_methods" IS E'stores selected payment methods for user';
