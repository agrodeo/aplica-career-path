insert into public.plans(code,name,weekly_application_limit,price_amount,price_currency,billing_period,active,sort_order)
values('invited','Invitaciones',5,0,'USD','week',false,99);
create schema if not exists aplica_private;
revoke all on schema aplica_private from public,anon,authenticated;
create table aplica_private.job_invites(
 owner_id uuid primary key references auth.users(id) on delete cascade,
 token uuid unique not null default gen_random_uuid()
);
create table aplica_private.job_referrals(
 member_id uuid primary key references auth.users(id) on delete cascade,
 owner_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 check(member_id<>owner_id)
);
create index on aplica_private.job_referrals(owner_id);
alter table aplica_private.job_invites enable row level security;
alter table aplica_private.job_referrals enable row level security;
create function aplica_private.capture_job_invite() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.raw_user_meta_data->>'aplica_invite' is not null then
   insert into aplica_private.job_referrals(member_id,owner_id)
   select new.id,i.owner_id from aplica_private.job_invites i
   where i.token::text=new.raw_user_meta_data->>'aplica_invite' and i.owner_id<>new.id
   on conflict do nothing;
 end if;
 return new;
end $$;
revoke all on function aplica_private.capture_job_invite() from public,anon,authenticated;
create trigger capture_aplica_invite after insert on auth.users for each row execute function aplica_private.capture_job_invite();
create function public.aplica_access() returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); referral uuid; n int; active_plan text;
begin
 if uid is null or not exists(select 1 from auth.users where id=uid and email_confirmed_at is not null and deleted_at is null) then raise exception 'Confirmá tu email para continuar';end if;
 insert into aplica_private.job_invites(owner_id) values(uid) on conflict do nothing;
 select token into referral from aplica_private.job_invites where owner_id=uid;
 select count(distinct lower(regexp_replace(u.email,'[+][^@]*@','@'))) into n from aplica_private.job_referrals r
 join auth.users u on r.member_id=u.id join auth.users o on o.id=uid
 where r.owner_id=uid and u.email_confirmed_at is not null and u.deleted_at is null and (u.banned_until is null or u.banned_until < now())
 and lower(regexp_replace(u.email,'[+][^@]*@','@'))<>lower(regexp_replace(o.email,'[+][^@]*@','@'));
 if n>=5 then
 insert into public.subscriptions(user_id,plan_code,status,provider) values(uid,'invited','active','referral')
 on conflict(user_id) do update set status='active',plan_code='invited',provider='referral',provider_reference=null,current_period_start=null,current_period_end=null,updated_at=now()
 where public.subscriptions.status<>'active' or public.subscriptions.current_period_end<=now();
 end if;
 select plan_code into active_plan from public.subscriptions where user_id=uid and status='active' and (current_period_end is null or current_period_end>now());
 return jsonb_build_object('code',referral,'confirmed',n,'plan',active_plan);
end $$;
revoke all on function public.aplica_access() from public,anon;
grant execute on function public.aplica_access() to authenticated;
