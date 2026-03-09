alter table "public"."releases" drop constraint "max_title_length";

alter table "public"."releases" add constraint "max_title_length" check (char_length(title) <= 100);

