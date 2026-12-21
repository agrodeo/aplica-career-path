create table aplica_private.registration_limits (
 bucket bigint not null, source text not null, attempts int not null,
 primary key (bucket,source)
);
alter table aplica_private.registration_limits enable row level security;
revoke all on aplica_private.registration_limits from public,anon,authenticated;
create function public.aplica_register_allowed(p_key text) returns boolean
language plpgsql security definer set search_path='' as $$
declare b bigint := floor(extract(epoch from now())/600); n int;
begin
 if p_key is null or p_key !~ '^[0-9a-f]{64}$' then return false; end if;
 delete from aplica_private.registration_limits where bucket < b-1;
 insert into aplica_private.registration_limits as l values (b,p_key,1)
 on conflict(bucket,source) do update set attempts=l.attempts+1 returning attempts into n;
 if n>10 then return false;end if;
 insert into aplica_private.registration_limits as l values (b,'total',1)
 on conflict(bucket,source) do update set attempts=l.attempts+1 returning attempts into n;
 return n<=300;
end $$;
revoke all on function public.aplica_register_allowed(text) from public,anon,authenticated;
grant execute on function public.aplica_register_allowed(text) to service_role;
alter table aplica_private.job_referrals add column proved_email text;
CREATE OR REPLACE FUNCTION public.aplica_access()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid(); referral uuid; n int; active_plan text;
begin
 if uid is null or not exists(select 1 from auth.users where id=uid and email_confirmed_at is not null and deleted_at is null) then raise exception 'Confirmá tu email para continuar';end if;
 if exists(select 1 from jsonb_array_elements(coalesce(auth.jwt()->'amr','[]'::jsonb)) amr where amr->>'method'='otp') then
   update aplica_private.job_referrals r set proved_email=lower(u.email) from auth.users u
   where r.member_id=uid and u.id=uid and lower(u.email)=lower(auth.jwt()->>'email') and r.proved_email is distinct from lower(u.email);
 end if;
 insert into aplica_private.job_invites(owner_id) values(uid) on conflict do nothing;
 select token into referral from aplica_private.job_invites where owner_id=uid;
 select count(distinct lower(regexp_replace(u.email,'[+][^@]*@','@'))) into n from aplica_private.job_referrals r
 join auth.users u on r.member_id=u.id join auth.users o on o.id=uid
 where r.owner_id=uid and r.proved_email=lower(u.email) and u.email_confirmed_at is not null and u.deleted_at is null and (u.banned_until is null or u.banned_until < now())
 and lower(regexp_replace(u.email,'[+][^@]*@','@'))<>lower(regexp_replace(o.email,'[+][^@]*@','@'));
 if n>=5 then
 insert into public.subscriptions(user_id,plan_code,status,provider) values(uid,'invited','active','referral')
 on conflict(user_id) do update set status='active',plan_code='invited',provider='referral',provider_reference=null,current_period_start=null,current_period_end=null,updated_at=now()
 where public.subscriptions.status<>'active' or public.subscriptions.current_period_end<=now();
 end if;
 select plan_code into active_plan from public.subscriptions where user_id=uid and status='active' and (current_period_end is null or current_period_end>now());
 return jsonb_build_object('code',referral,'confirmed',n,'plan',active_plan,'invitePending',exists(select 1 from aplica_private.job_referrals where member_id=uid and proved_email is distinct from lower(auth.jwt()->>'email')));
end $function$
;
