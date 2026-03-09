CREATE TABLE public.follows (
    id uuid DEFAULT public.gen_random_uuid() PRIMARY KEY,
    follower_id text NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    following_id text NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    created_at timestamp with time zone DEFAULT now(),
    UNIQUE(follower_id, following_id),
    CHECK (follower_id != following_id)
);

CREATE INDEX follows_follower_id_created_at_idx ON public.follows(follower_id, created_at DESC);
CREATE INDEX follows_following_id_created_at_idx ON public.follows(following_id, created_at DESC);
