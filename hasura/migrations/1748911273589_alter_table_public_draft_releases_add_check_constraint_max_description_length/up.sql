alter table "public"."draft_releases" drop constraint "max_description_length";
alter table "public"."draft_releases" add constraint "max_description_length" check (char_length(description) <= 10000);
