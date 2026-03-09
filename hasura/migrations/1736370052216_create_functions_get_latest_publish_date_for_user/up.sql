CREATE OR REPLACE FUNCTION public.get_latest_live_publish_date_dev(user_row users)
RETURNS timestamp with time zone
LANGUAGE sql
STABLE
AS $$
  SELECT MAX(publish_date)
  FROM releases
  WHERE creator_id = user_row.id 
  AND chain_id = '84532' -- base sepolia
  AND publish_date IS NOT NULL
  AND publish_date <= CURRENT_TIMESTAMP
  AND is_hidden_by_artist = false;
$$;

CREATE OR REPLACE FUNCTION public.get_latest_live_publish_date_prod(user_row users)
RETURNS timestamp with time zone
LANGUAGE sql
STABLE
AS $$
  SELECT MAX(publish_date)
  FROM releases
  WHERE creator_id = user_row.id 
  AND chain_id = '8453' -- base mainnet
  AND publish_date IS NOT NULL
  AND publish_date <= CURRENT_TIMESTAMP
  AND is_hidden_by_artist = false;
$$;