create table public.aplica_autopilot (
 user_id uuid primary key references auth.users on delete cascade,
 token uuid not null default gen_random_uuid(), enabled boolean not null,
 valid_until timestamptz not null, daily_limit integer not null check(daily_limit between 1 and 3),
 prefs jsonb not null, last_scan timestamptz, last_result text
);
create table public.aplica_auto_dispatch (
 attempt_id uuid primary key references public.application_attempts on delete cascade,
 user_id uuid not null references auth.users on delete cascade, token uuid not null,
 job_id uuid not null, destination text not null, snapshot jsonb not null,
 created_at timestamptz not null default now(), unique(user_id,destination)
);
create index aplica_dispatch_history on public.aplica_auto_dispatch(user_id,created_at);
alter table public.aplica_autopilot enable row level security;
alter table public.aplica_auto_dispatch enable row level security;
revoke all on public.aplica_autopilot,public.aplica_auto_dispatch from public,anon,authenticated;
grant select on public.aplica_autopilot to authenticated;
grant all on public.aplica_autopilot,public.aplica_auto_dispatch to service_role;
create policy own_pilot on public.aplica_autopilot for select to authenticated using ((select auth.uid())=user_id);

create function public.set_aplica_autopilot(p_enabled boolean,p_limit int default 1,p_prefs jsonb default null)
returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); until_at timestamptz; pref public.job_preferences;
begin
 if u is null then raise exception 'Ingresá a tu cuenta'; end if;
 if p_enabled is not true then
  update public.aplica_autopilot set enabled=false,token=gen_random_uuid() where user_id=u;
  return;
 end if;
 select * into pref from public.job_preferences where user_id=u;
 if pref.user_id is null or to_jsonb(pref) is distinct from p_prefs or
 coalesce(cardinality(pref.target_roles),0)=0 or coalesce(cardinality(pref.target_locations),0)=0 then
  raise exception 'Revisá tus puestos y ubicaciones antes de activar'; end if;
 if not exists(select 1 from auth.users where id=u and email_confirmed_at is not null) or
 not exists(select 1 from public.auto_apply_consents where user_id=u and authorized and revoked_at is null)
 then raise exception 'Confirmá tu correo y autorizá los envíos en tu perfil'; end if;
 select least(now()+interval '7 days',current_period_end) into until_at from public.subscriptions
 where user_id=u and status='active' and (current_period_end is null or current_period_end>now());
 if until_at is null then raise exception 'Necesitás un plan activo'; end if;
 insert into public.aplica_autopilot(user_id,enabled,valid_until,daily_limit,prefs)
 values(u,true,until_at,p_limit,p_prefs)
 on conflict(user_id) do update set enabled=true,valid_until=until_at,daily_limit=p_limit,
 prefs=p_prefs,token=gen_random_uuid(),last_scan=null,last_result=null;
end $$;
revoke all on function public.set_aplica_autopilot(boolean,int,jsonb) from public,anon;
grant execute on function public.set_aplica_autopilot(boolean,int,jsonb) to authenticated;

create function aplica_private.pilot_ok(u uuid,t uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from public.aplica_autopilot a join public.job_preferences p using(user_id)
 join public.subscriptions s using(user_id) join public.auto_apply_consents c using(user_id)
 where a.user_id=u and a.token=t and a.enabled and a.valid_until>now() and a.prefs=to_jsonb(p)
 and c.authorized and c.revoked_at is null and s.status='active' and (s.current_period_end is null or s.current_period_end>now()))
$$;
revoke all on function aplica_private.pilot_ok(uuid,uuid) from public,anon,authenticated;
create function public.enqueue_aplica_auto(p_user uuid,p_job uuid,p_token uuid,p_url text,p_schema uuid)
returns text language plpgsql security definer set search_path='' as $$
declare a public.aplica_autopilot; j public.jobs; result text; aid uuid;
begin
 select * into a from public.aplica_autopilot where user_id=p_user for update;
 if not aplica_private.pilot_ok(p_user,p_token) then return 'paused'; end if;
 if (select count(*) from public.aplica_auto_dispatch where user_id=p_user and created_at>now()-interval '24 hours')>=a.daily_limit
 or (select count(*) from public.application_attempts where user_id=p_user and queued_at>now()-interval '7 days')>=
 (a.prefs->>'maximum_applications_per_week')::int then return 'limit'; end if;
 select * into j from public.jobs where id=p_job and application_url=p_url and application_schema_id=p_schema
 and is_active and auto_apply_eligible and ats_type in ('ashby','greenhouse') and last_verified_at>now()-interval '48 hours' for share;
 if j.id is null then return 'skip'; end if;
 if exists(select from public.application_attempts x join public.jobs y on y.id=x.job_id where x.user_id=p_user and (x.job_id=p_job or y.application_url=p_url))
 or exists(select from public.aplica_auto_dispatch where user_id=p_user and destination=p_url) then return 'duplicate'; end if;
 result:=public.enqueue_application(p_user,p_job,null,100);
 if result='queued' then
  select attempt_id into strict aid from public.application_queue where user_id=p_user and job_id=p_job;
  insert into public.aplica_auto_dispatch(attempt_id,user_id,token,job_id,destination,snapshot)
  values(aid,p_user,p_token,p_job,p_url,to_jsonb(j)-'raw_data'-'last_verified_at');
 end if;
 return result;
end $$;
create function public.aplica_dispatch_mode(p_attempt uuid) returns text language sql stable security definer set search_path='' as $$
 select case when d.attempt_id is null then 'manual'
 when aplica_private.pilot_ok(d.user_id,d.token) and j.id=d.job_id and x.user_id=d.user_id
 and j.last_verified_at>now()-interval '48 hours' and d.snapshot=(to_jsonb(j)-'raw_data'-'last_verified_at')
 then 'auto' else 'paused' end from public.application_attempts x
 join public.jobs j on j.id=x.job_id left join public.aplica_auto_dispatch d on d.attempt_id=x.id where x.id=p_attempt
$$;
revoke all on function public.enqueue_aplica_auto(uuid,uuid,uuid,text,uuid),public.aplica_dispatch_mode(uuid) from public,anon,authenticated;
grant execute on function public.enqueue_aplica_auto(uuid,uuid,uuid,text,uuid),public.aplica_dispatch_mode(uuid) to service_role;
