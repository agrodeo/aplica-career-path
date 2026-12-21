create policy "members can read invitation quota" on public.plans for select to authenticated
 using (code='invited' and exists(select 1 from public.subscriptions s where s.user_id=auth.uid() and s.plan_code='invited' and s.status='active'));
alter table public.aplica_orders add column amount_ars int not null default 14900 check(amount_ars>0);
create table aplica_private.first_offer (
 user_id uuid primary key references auth.users(id) on delete cascade,
 deadline timestamptz not null
);
alter table aplica_private.first_offer enable row level security;
revoke all on aplica_private.first_offer from public,anon,authenticated;
create function public.aplica_quote(p_user uuid,p_expected int default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare cutoff timestamptz; amount int:=14900; result jsonb; order_id uuid;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,91));
 if not public.aplica_ready() then return jsonb_build_object('available',false);end if;
 if exists (select from public.subscriptions where user_id=p_user and status='active' and (current_period_end is null or current_period_end>now())) then
   return jsonb_build_object('active',true,'available',false);
 end if;
 if not exists(select from public.aplica_orders where user_id=p_user and approved_at is not null) then
   insert into aplica_private.first_offer values(p_user,now()+interval '24 hours') on conflict do nothing;
   select deadline into cutoff from aplica_private.first_offer where user_id=p_user and deadline>now();
   if cutoff is not null then amount:=11920; end if;
 end if;
 result:=jsonb_build_object('available',true,'amount',amount,'deadline',cutoff,'serverTime',now());
 if p_expected is null then return result;end if;
 if amount<>p_expected then return result||jsonb_build_object('changed',true);end if;
 insert into public.aplica_orders(user_id,amount_ars) values(p_user,amount) returning id into order_id;
 return result||jsonb_build_object('orderId',order_id,'expires',least(now()+interval '30 minutes',cutoff));
end $$;
revoke all on function public.aplica_quote(uuid,int) from public,anon,authenticated;
grant execute on function public.aplica_quote(uuid,int) to service_role;
