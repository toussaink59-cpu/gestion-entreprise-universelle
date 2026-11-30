
-- PolyGest V1: activities supported by each company.
-- Existing companies retain an empty activity list.
-- Activities, permissions and subscriptions are independent.

ALTER TABLE public.companies
  ADD COLUMN activity_codes text[] NOT NULL DEFAULT ARRAY[]::text[];

ALTER TABLE public.companies
  ADD CONSTRAINT companies_activity_codes_valid_check
  CHECK (
    CASE
      WHEN cardinality(activity_codes) > 3 THEN false
      WHEN cardinality(activity_codes) = 0 THEN true
      WHEN array_ndims(activity_codes) <> 1 THEN false
      WHEN array_lower(activity_codes, 1) <> 1 THEN false
      WHEN array_position(activity_codes, NULL) IS NOT NULL THEN false
      WHEN NOT (
        activity_codes <@ ARRAY['btp', 'commerce', 'projects']::text[]
      ) THEN false
      WHEN cardinality(activity_codes) = 1 THEN true
      WHEN cardinality(activity_codes) = 2 THEN
        activity_codes[1] IS DISTINCT FROM activity_codes[2]
      ELSE (
        activity_codes[1] IS DISTINCT FROM activity_codes[2]
        AND activity_codes[1] IS DISTINCT FROM activity_codes[3]
        AND activity_codes[2] IS DISTINCT FROM activity_codes[3]
      )
    END
  );

COMMENT ON COLUMN public.companies.activity_codes IS
  'Company activities: btp, commerce, projects. Independent from permissions and subscriptions.';

-- Create a company with its activities.
-- The existing create_company function remains the single source
-- of truth for authentication, company validation and owner membership.

CREATE FUNCTION public.create_company_with_activities(
  p_legal_name text,
  p_trade_name text,
  p_country_code text,
  p_currency text,
  p_timezone text,
  p_activity_codes text[]
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_company_id uuid;
  v_activity_codes text[];
BEGIN
  -- Require one to three activities.
  IF p_activity_codes IS NULL
     OR cardinality(p_activity_codes) NOT BETWEEN 1 AND 3 THEN
    RAISE EXCEPTION 'invalid company activities'
      USING ERRCODE = '22023';
  END IF;

  -- Reject NULL and unsupported values.
  IF EXISTS (
    SELECT 1
    FROM unnest(p_activity_codes) AS selected(code)
    WHERE code IS NULL
       OR code <> ALL (
         ARRAY['btp', 'commerce', 'projects']::text[]
       )
  ) THEN
    RAISE EXCEPTION 'invalid company activity code'
      USING ERRCODE = '22023';
  END IF;

  -- Reject duplicates.
  IF cardinality(p_activity_codes) <> (
    SELECT count(DISTINCT code)::integer
    FROM unnest(p_activity_codes) AS selected(code)
  ) THEN
    RAISE EXCEPTION 'duplicate company activity code'
      USING ERRCODE = '22023';
  END IF;

  -- Normalize activity ordering.
  SELECT array_agg(code ORDER BY code)
  INTO v_activity_codes
  FROM (
    SELECT DISTINCT code
    FROM unnest(p_activity_codes) AS selected(code)
  ) AS normalized;

  -- Reuse the existing authenticated company creation process.
  v_company_id := public.create_company(
    p_legal_name,
    p_trade_name,
    p_country_code,
    p_currency,
    p_timezone
  );

  -- Save activities in the same transaction.
  UPDATE public.companies
  SET activity_codes = v_activity_codes
  WHERE id = v_company_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'created company could not be updated'
      USING ERRCODE = 'P0002';
  END IF;

  RETURN v_company_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.create_company_with_activities(
  text, text, text, text, text, text[]
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.create_company_with_activities(
  text, text, text, text, text, text[]
) TO authenticated;
