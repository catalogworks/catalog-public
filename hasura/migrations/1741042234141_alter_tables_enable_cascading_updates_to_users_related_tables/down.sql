-- Drop CASCADE UPDATE constraints
ALTER TABLE "public"."collaborators" 
    DROP CONSTRAINT IF EXISTS "collaborators_collaborator_id_fkey";

ALTER TABLE "public"."collection_signatures" 
    DROP CONSTRAINT IF EXISTS "collection_signatures_creator_id_fkey";

ALTER TABLE "public"."releases" 
    DROP CONSTRAINT IF EXISTS "releases_creator_id_fkey";

ALTER TABLE "public"."release_collaborators" 
    DROP CONSTRAINT IF EXISTS "release_collaborators_collaborator_id_fkey";

ALTER TABLE "public"."user_payment_methods" 
    DROP CONSTRAINT IF EXISTS "user_payment_methods_user_id_fkey";

ALTER TABLE "public"."follows" 
    DROP CONSTRAINT IF EXISTS "follows_follower_id_fkey",
    DROP CONSTRAINT IF EXISTS "follows_following_id_fkey";

-- Re-add original constraints without CASCADE UPDATE
ALTER TABLE "public"."collaborators" 
    ADD CONSTRAINT "collaborators_collaborator_id_fkey" 
    FOREIGN KEY ("collaborator_id") 
    REFERENCES "public"."users"("id") 
    ON UPDATE RESTRICT ON DELETE CASCADE;

ALTER TABLE "public"."collection_signatures" 
    ADD CONSTRAINT "collection_signatures_creator_id_fkey" 
    FOREIGN KEY ("creator_id") 
    REFERENCES "public"."users"("id") 
    ON UPDATE RESTRICT ON DELETE CASCADE;

ALTER TABLE "public"."releases" 
    ADD CONSTRAINT "releases_creator_id_fkey" 
    FOREIGN KEY ("creator_id") 
    REFERENCES "public"."users"("id") 
    ON UPDATE RESTRICT ON DELETE CASCADE;

ALTER TABLE "public"."release_collaborators" 
    ADD CONSTRAINT "release_collaborators_collaborator_id_fkey" 
    FOREIGN KEY ("collaborator_id") 
    REFERENCES "public"."users"("id") 
    ON UPDATE RESTRICT ON DELETE CASCADE;

ALTER TABLE "public"."user_payment_methods" 
    ADD CONSTRAINT "user_payment_methods_user_id_fkey" 
    FOREIGN KEY ("user_id") 
    REFERENCES "public"."users"("id") 
    ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE "public"."follows" 
    ADD CONSTRAINT "follows_follower_id_fkey" 
    FOREIGN KEY ("follower_id") 
    REFERENCES "public"."users"("id") 
    ON UPDATE RESTRICT ON DELETE CASCADE,
    ADD CONSTRAINT "follows_following_id_fkey" 
    FOREIGN KEY ("following_id") 
    REFERENCES "public"."users"("id") 
    ON UPDATE RESTRICT ON DELETE CASCADE; 