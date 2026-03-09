DROP FUNCTION IF EXISTS public.migrate_bookmarks(text, text) CASCADE;
DROP TRIGGER IF EXISTS set_public_bookmarks_updated_at ON public.bookmarks;
DROP TABLE IF EXISTS public.bookmarks CASCADE;