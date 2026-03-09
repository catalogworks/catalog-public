-----------------------------------
-- 1️⃣ add the column (nullable for now)
------------------------------------
ALTER TABLE public.users
  ADD COLUMN referral_code text UNIQUE;   -- NULLs allowed; no default

------------------------------------
-- 2️⃣ trigger function: generate an 8-char hex string
------------------------------------
CREATE OR REPLACE FUNCTION public.set_referral_code_8hex()
RETURNS trigger AS $$
DECLARE
  v_code text;
  tries  int := 0;
BEGIN
  IF NEW.referral_code IS NOT NULL THEN         -- caller supplied one
    RETURN NEW;
  END IF;

  LOOP
    v_code := encode(gen_random_bytes(4), 'hex');   -- 8 chars, 32 bits

    IF NOT EXISTS (SELECT 1
                   FROM   public.users
                   WHERE  referral_code = v_code) THEN
      NEW.referral_code := v_code;
      RETURN NEW;                                  -- unique, done
    END IF;

    tries := tries + 1;
    IF tries >= 5 THEN
      RAISE EXCEPTION
        'could not generate unique 8-char referral_code after % attempts', tries;
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

------------------------------------
-- 3️⃣ attach the trigger
------------------------------------
CREATE TRIGGER trg_set_referral_code_8hex
BEFORE INSERT OR UPDATE ON public.users
FOR EACH ROW
EXECUTE FUNCTION public.set_referral_code_8hex();

------------------------------------
-- 4️⃣ back-fill existing rows (fire the trigger once per NULL row)
------------------------------------
UPDATE public.users
SET    referral_code = NULL      -- forces trigger to assign a code
WHERE  referral_code IS NULL;
