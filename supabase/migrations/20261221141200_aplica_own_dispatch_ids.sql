create policy own_dispatch_ids on public.aplica_auto_dispatch for select to authenticated using ((select auth.uid())=user_id);
grant select(attempt_id) on public.aplica_auto_dispatch to authenticated;
