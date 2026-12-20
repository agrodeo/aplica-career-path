insert into public.plans(code,name,weekly_application_limit,price_amount,price_currency,billing_period,active,sort_order)
values('pase_ar','Pase de 7 días',25,14900,'ARS','week',true,1);
update public.plans set active=false where code in ('starter','pro','max');
create table public.aplica_orders (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(), payment_id text unique, status text not null default 'pending', approved_at timestamptz
);
alter table public.aplica_orders enable row level security;
revoke all on public.aplica_orders from anon,authenticated,public;
grant select,insert,update on public.aplica_orders to service_role;
create function public.apply_aplica_payment(order_ref uuid, payment_ref text, state text, paid_at timestamptz) returns text language plpgsql security definer set search_path='' as $$
declare o public.aplica_orders; until_at timestamptz;
begin
 select * into o from public.aplica_orders where id=order_ref for update;
 if o.id is null or (o.payment_id is not null and o.payment_id<>payment_ref) then return 'ignored';end if;
 if state in ('refunded','charged_back','cancelled') then
 update public.aplica_orders set status=state,payment_id=payment_ref where id=o.id;
 update public.subscriptions set status='inactive',updated_at=now() where user_id=o.user_id and provider='mercadopago' and provider_reference=payment_ref;
 return state;
 end if;
 if o.status<>'pending' or state<>'approved' or paid_at is null or paid_at < o.created_at-interval '5 minutes' or paid_at>now()+interval '5 minutes' then return 'ignored';end if;
 until_at:=paid_at+interval '7 days';
 update public.aplica_orders set status='approved',payment_id=payment_ref,approved_at=paid_at where id=o.id;
 insert into public.subscriptions(user_id,plan_code,status,current_period_start,current_period_end,provider,provider_reference)
 values(o.user_id,'pase_ar','active',paid_at,until_at,'mercadopago',payment_ref)
 on conflict(user_id) do update set plan_code='pase_ar', status='active', current_period_start=paid_at,current_period_end=until_at,provider='mercadopago',provider_reference=payment_ref,updated_at=now()
 where public.subscriptions.current_period_end is null or public.subscriptions.current_period_end < until_at;
 return 'approved';
end $$;
revoke all on function public.apply_aplica_payment(uuid,text,text,timestamptz) from public,anon,authenticated;
grant execute on function public.apply_aplica_payment(uuid,text,text,timestamptz) to service_role;
create function aplica_private.require_access() returns trigger language plpgsql security definer set search_path='' as $$
declare sub public.subscriptions; cap int; used int;
begin
 select * into sub from public.subscriptions where user_id=new.user_id for update;
 if sub.status is distinct from 'active' or sub.current_period_end<=now() then raise exception 'Plan requerido';end if;
 select weekly_application_limit into cap from public.plans where code=sub.plan_code;
 select count(*) into used from public.application_attempts a where a.user_id=new.user_id and
 ((a.queued_at>=coalesce(sub.current_period_start,date_trunc('week',now())) and a.status='verified') or a.status in ('queued','preparing','resume_generating','ready','submitting','submitted_unverified','failed_retryable'));
 if used>=cap then raise exception 'Sin cupo disponible';end if;
 return new;
end $$;
revoke all on function aplica_private.require_access() from public,anon,authenticated;
create trigger aplica_attempt_access before insert on public.application_attempts for each row execute function aplica_private.require_access();
