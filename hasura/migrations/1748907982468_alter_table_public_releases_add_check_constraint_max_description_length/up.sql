alter table "public"."releases" drop constraint "max_description_length";
alter table "public"."releases" add constraint "max_description_length" check (char_length(description) <= 10000);
