-- Trial access control: get_company_access_status is meant for authenticated
-- users only. The previous migration revoked PUBLIC, anon and authenticated
-- before granting authenticated, but default privileges still left service_role
-- with EXECUTE. Remove it explicitly.
--
-- Same content and version as the migration already applied on DEV.

begin;

revoke execute on function public.get_company_access_status(uuid)
  from service_role;

commit;
