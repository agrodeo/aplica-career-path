create function public.academy_can_upload() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.academy_progress where student=auth.uid())
 and not exists(select 1 from public.academy_attempts where student=auth.uid() and status in ('pending','approved'))
 and (select count(*) from storage.objects where bucket_id='academy-work' and name like auth.uid()::text||'/%'
 and created_at>now()-interval '24 hours')<3
$$;
revoke all on function public.academy_can_upload() from public,anon;
grant execute on function public.academy_can_upload() to authenticated;
alter policy academy_files_insert on storage.objects with check (
 bucket_id='academy-work' and (storage.foldername(name))[1]=(select auth.uid())::text and storage.extension(name)='zip'
 and (select public.academy_can_upload())
);
