alter table "public"."draft_releases" drop constraint "max_description_length";
alter table "public"."draft_releases" add constraint "max_description_length" check (CHECK (char_length(description) <= 1500));
