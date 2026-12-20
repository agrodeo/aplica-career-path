create or replace function public.aplica_ready() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.jobs where is_active and auto_apply_eligible)
$$;
revoke all on function public.aplica_ready() from public;
grant execute on function public.aplica_ready() to anon,authenticated,service_role;
