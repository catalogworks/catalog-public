alter table "public"."users"
  add column "invited_by" text null;
alter table "public"."users"
  add constraint "users_invited_by_fkey"
  foreign key ("invited_by")
  references "public"."users"
  ("id") on update cascade on delete set null;

