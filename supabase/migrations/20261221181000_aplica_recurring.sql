insert into public.plans(code,name,weekly_application_limit,price_amount,price_currency,billing_period,active,sort_order)
values ('weekly_ar','Semanal',25,14900,'ARS','week',true,1),('monthly_ar','Mensual',100,39900,'ARS','month',true,2);
update public.plans set active=false where code='pase_ar';
create policy "legacy pass quota" on public.plans for select to authenticated using(code='pase_ar');
create table public.aplica_recurring(
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade,
 plan text not null check(plan in ('weekly_ar','monthly_ar')), initial_price int not null,
 mp_id text unique, state text not null default 'creating', created_at timestamptz not null default now(),
 next_charge timestamptz, checkout_url text,
 check(state in ('creating','pending','authorized','paused','cancelled','failed')),
 check((plan='weekly_ar' and initial_price in(11920,14900)) or (plan='monthly_ar' and initial_price in(31920,39900)))
);
create unique index aplica_one_agreement on public.aplica_recurring(user_id) where state not in ('cancelled','failed');
alter table public.aplica_recurring enable row level security;
revoke all on public.aplica_recurring from public,anon,authenticated;
grant select,insert,update on public.aplica_recurring to service_role;
alter table public.aplica_orders add column agreement_id uuid references public.aplica_recurring(id);
create function public.aplica_recurring_charge(agreement uuid, pay_id text, amount int, payment_state text, approved timestamptz, next_due timestamptz)
returns text language plpgsql security definer set search_path='' as $$
declare r public.aplica_recurring; o public.aplica_orders; until_at timestamptz; full_amount int;
begin
 select * into strict r from public.aplica_recurring where id=agreement for update;
 full_amount:=case when r.plan='weekly_ar' then 14900 else 39900 end;
 if amount is null or amount not in (r.initial_price,full_amount) or pay_id is null then return 'ignored';end if;
 select * into o from public.aplica_orders where payment_id=pay_id;
 if found and o.agreement_id is distinct from agreement then return 'ignored';end if;
 if payment_state in ('refunded','charged_back') then
  insert into public.aplica_orders(user_id,payment_id,amount_ars,status,agreement_id,approved_at) values(r.user_id,pay_id,amount,payment_state,r.id,approved)
  on conflict(payment_id) do update set status=excluded.status;
  update public.subscriptions set status='inactive',updated_at=now() where user_id=r.user_id and provider_reference=pay_id;
  return payment_state;
 end if;
 if o.id is not null or payment_state is distinct from 'approved' or approved is null or approved>now()+interval '5 minutes' or approved<r.created_at-interval '5 minutes' then return 'ignored';end if;
 until_at:=approved+case when r.plan='weekly_ar' then interval '7 days' else interval '1 month' end;
 if next_due>approved and next_due<=until_at+interval '3 days' then until_at:=next_due;end if;
 insert into public.aplica_orders(user_id,payment_id,amount_ars,status,agreement_id,approved_at) values(r.user_id,pay_id,amount,'approved',r.id,approved);
 if until_at<=now() then return 'expired';end if;
 insert into public.subscriptions(user_id,plan_code,status,current_period_start,current_period_end,provider,provider_reference)
 values(r.user_id,r.plan,'active',approved,until_at,'mercadopago',pay_id)
 on conflict(user_id) do update set plan_code=excluded.plan_code,status='active',current_period_start=approved,current_period_end=until_at,provider='mercadopago',provider_reference=pay_id,updated_at=now()
 where public.subscriptions.current_period_start is null or public.subscriptions.current_period_start<approved;
 return 'approved';
end $$;
revoke all on function public.aplica_recurring_charge(uuid,text,int,text,timestamptz,timestamptz) from public,anon,authenticated;
grant execute on function public.aplica_recurring_charge(uuid,text,int,text,timestamptz,timestamptz) to service_role;
