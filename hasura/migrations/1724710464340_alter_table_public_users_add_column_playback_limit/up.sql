ALTER TABLE "public"."users" 
ADD COLUMN "playback_limit" INTEGER NULL DEFAULT '5';

ALTER TABLE "public"."users" 
ADD CONSTRAINT "playback_limit_max_99" 
CHECK ("playback_limit" < 100);