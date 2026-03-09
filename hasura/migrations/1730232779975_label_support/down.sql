
DROP FUNCTION IF EXISTS public.all_collaborators(users, json);

INSERT INTO collaborator_types (value, description) VALUES ('Producer', 'Producer of a track');
ALTER TABLE "public"."users" DROP COLUMN "is_label";
