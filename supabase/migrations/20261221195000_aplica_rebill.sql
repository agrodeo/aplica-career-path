alter table public.aplica_recurring add column rebill_link text unique, add column rebill_subscription text unique, add column rebill_plan text, add column link_expires timestamptz;
update public.plans set name='Pase de 7 días' where code='weekly_ar';
CREATE OR REPLACE FUNCTION public.aplica_recurring_charge(agreement uuid, pay_id text, amount integer, payment_state text, approved timestamp with time zone, next_due timestamp with time zone)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
 values(r.user_id,r.plan,'active',approved,until_at,'rebill',pay_id)
 on conflict(user_id) do update set plan_code=excluded.plan_code,status='active',current_period_start=approved,current_period_end=until_at,provider='rebill',provider_reference=pay_id,updated_at=now()
 where public.subscriptions.current_period_start is null or public.subscriptions.current_period_start<approved;
 return 'approved';
end $function$
;
