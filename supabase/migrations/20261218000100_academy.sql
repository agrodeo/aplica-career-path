create table public.academy_progress (
 student uuid primary key references auth.users(id) on delete cascade,
 draft jsonb not null check (jsonb_typeof(draft)='object' and octet_length(draft::text)<=500000),
 revision int not null default 1,
 updated_at timestamptz not null default now(),
 invite uuid unique not null default gen_random_uuid(),
 referred_by uuid references auth.users(id) on delete set null,
 check (student<>referred_by)
);
create index academy_referrer on public.academy_progress(referred_by);
create table public.academy_attempts(
 id uuid primary key default gen_random_uuid(),
 student uuid not null references auth.users(id) on delete cascade,
 submitted_at timestamptz not null default now(),
 holder text not null check(length(trim(holder)) between 3 and 90),
 work jsonb not null, attachment text not null,
 status text not null default 'pending' check(status in ('pending','revise','approved','revoked')),
 feedback text, scores int[], examiner text,
 credential uuid unique, issued date,
 check(status!='approved' or (credential is not null and issued is not null and scores is not null))
);
create index academy_student on public.academy_attempts(student,submitted_at desc);
create unique index academy_open on public.academy_attempts(student) where status in ('pending','approved');
alter table public.academy_progress enable row level security;
alter table public.academy_attempts enable row level security;
revoke all on public.academy_progress,public.academy_attempts from public,anon,authenticated;
grant select(student,draft,revision,updated_at,invite) on public.academy_progress to authenticated;
grant select(id,student,submitted_at,holder,status,feedback,scores,credential,issued,attachment,work) on public.academy_attempts to authenticated;
create policy academy_own on public.academy_progress for select to authenticated using ((select auth.uid())=student);
create policy academy_attempt_own on public.academy_attempts for select to authenticated using ((select auth.uid())=student);
create function public.academy_save(payload jsonb, expected integer, ref uuid default null) returns integer
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); new_rev integer;
begin
 if u is null then raise exception 'login'; end if;
 if expected=0 then
 insert into public.academy_progress(student,draft,referred_by) values (u,payload,
 (select student from public.academy_progress where invite=ref and student<>u and updated_at <= now()))
 on conflict(student) do nothing returning revision into new_rev;
 else
 update public.academy_progress set draft=payload,revision=revision+1,updated_at=now()
 where student=u and revision=expected returning revision into new_rev;
 end if;
 if new_rev is null then raise exception 'revision_conflict'; end if;
 return new_rev;
end $$;
create function public.academy_referrals() returns integer language sql stable security definer set search_path='' as $$
 select count(*)::integer from public.academy_progress p join auth.users u on u.id=p.student where p.referred_by=auth.uid() and u.email_confirmed_at is not null and u.is_anonymous is false
$$;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('academy-work','academy-work',false,10485760,array['application/zip','application/x-zip-compressed']);
create policy academy_files_insert on storage.objects for insert to authenticated with check (
 bucket_id='academy-work' and (storage.foldername(name))[1]=(select auth.uid())::text and storage.extension(name)='zip'
 and exists(select 1 from public.academy_progress where student=(select auth.uid()))
);
create policy academy_files_read on storage.objects for select to authenticated using (bucket_id='academy-work' and (storage.foldername(name))[1]=(select auth.uid())::text);
create function public.academy_submit(full_name text, version_number integer, object_path text) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); payload jsonb; item jsonb; j integer; submission uuid;
begin
 select draft into payload from public.academy_progress where student=u and revision=version_number for update;
 if payload is null then raise exception 'revision_conflict'; end if;
 if not exists(select from auth.users where id=u and email_confirmed_at is not null and is_anonymous is false) then raise exception 'email_required'; end if;
 if not exists(select from storage.objects where bucket_id='academy-work' and name=object_path and split_part(name,'/',1)=u::text and (metadata->>'size')::bigint>0) then raise exception 'missing_file'; end if;
 for j in 0..5 loop
 item:=payload->'core'->j::text;
 if item->'pass' is distinct from 'true'::jsonb or length(trim(coalesce(item->>'draft','')))<40 or length(trim(coalesce(item->>'revision','')))<40 or item->>'draft'=item->>'revision' or trim(item->>'control') is distinct from (array['17','140','30','615','92','2'])[j+1] then raise exception 'core_incomplete'; end if;
 end loop;
 for j in 0..7 loop
 item:=payload->'labs'->j::text;
 if item->'pass' is distinct from 'true'::jsonb or jsonb_typeof(item->'nums') is distinct from 'array' or jsonb_array_length(item->'nums')<2 or length(trim(coalesce(item->>'memo','')))<60 or length(trim(coalesce(item->>'audit','')))<40 or length(trim(coalesce(item->>'ask','')))<35 or length(trim(coalesce(item->>'reply','')))<30 or length(trim(coalesce(item->>'retry','')))<30 or length(trim(coalesce(item->>'change','')))<30 then raise exception 'lab_incomplete'; end if;
 end loop;
 if payload#>'{ml,pass}' is distinct from 'true'::jsonb or length(trim(coalesce(payload#>>'{ml,explain}','')))<100 then raise exception 'ml_incomplete'; end if;
 insert into public.academy_attempts(student,holder,work,attachment) values(u,trim(full_name),payload,object_path) returning id into submission;
 return submission;
end $$;
create function public.academy_verify(code uuid) returns table(holder text,issued date,credential uuid)
language sql stable security definer set search_path='' as $$
 select holder,issued,credential from public.academy_attempts where credential=code and status='approved'
$$;
create function public.academy_review(attempt uuid, assessor text, notes text, grades int[], oral_passed boolean) returns void
language plpgsql security invoker set search_path='' as $$
declare passed boolean;
begin
 if coalesce(length(trim(assessor)),0)<3 or coalesce(length(trim(notes)),0)<40 or cardinality(grades) is distinct from 4 or exists(select from unnest(grades) g where g is null or g not between 0 and 25) then raise exception 'invalid_review'; end if;
 passed:=oral_passed is true and 15<=all(grades) and (select sum(v) from unnest(grades) v)>=80;
 update public.academy_attempts set examiner=assessor,feedback=notes,scores=grades,status=case when passed then 'approved' else 'revise' end,credential=case when passed then gen_random_uuid() end,issued=case when passed then current_date end where id=attempt and status='pending';
 if not found then raise exception 'not_pending'; end if;
end $$;
revoke all on function public.academy_save(jsonb,int,uuid),public.academy_referrals(),public.academy_submit(text,int,text),public.academy_verify(uuid),public.academy_review(uuid,text,text,int[],boolean) from public,anon,authenticated;
grant execute on function public.academy_save(jsonb,int,uuid),public.academy_referrals(),public.academy_submit(text,int,text) to authenticated;
grant execute on function public.academy_verify(uuid) to anon,authenticated;
