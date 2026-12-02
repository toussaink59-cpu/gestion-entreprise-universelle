begin;

-- Internal tables are accessed only through controlled SECURITY DEFINER functions.
-- The service role must not have direct table privileges.
revoke all privileges on table public.company_invitation_tokens from service_role;
revoke all privileges on table public.quote_number_counters from service_role;

commit;