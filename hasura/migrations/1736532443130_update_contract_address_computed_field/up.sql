CREATE OR REPLACE FUNCTION public.get_cr_contract_address_for_release(release_row releases, hasura_session json)
 RETURNS text
 LANGUAGE plpgsql
 STABLE
AS $function$
DECLARE
    contract_address TEXT;
BEGIN
    SELECT cc.contract_address INTO contract_address
    FROM cr_contracts cc
    WHERE cc.user_id = release_row.creator_id AND cc.chain_id = release_row.chain_id
    LIMIT 1;

    RETURN COALESCE(contract_address, '');
END;
$function$;
