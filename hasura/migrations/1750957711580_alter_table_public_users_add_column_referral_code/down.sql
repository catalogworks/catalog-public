-- ────────────────────────────────────────────────────────────────
--  down.sql   •  rollback of referral_code feature
--              (drops trigger, function, and column)
-- ────────────────────────────────────────────────────────────────

------------------------------------
-- 1️⃣ remove the trigger
------------------------------------
DROP TRIGGER IF EXISTS trg_set_referral_code_8hex
ON public.users;

------------------------------------
-- 2️⃣ drop the trigger function
------------------------------------
DROP FUNCTION IF EXISTS public.set_referral_code_8hex();

------------------------------------
-- 3️⃣ drop the column
------------------------------------
ALTER TABLE public.users
  DROP COLUMN IF EXISTS referral_code;
