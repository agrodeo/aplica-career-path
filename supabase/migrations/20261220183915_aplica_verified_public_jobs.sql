create or replace function public.aplica_public_jobs() returns table(title text,company text,location text,description text,"applicationUrl" text,"verifiedAt" timestamptz)
language sql stable security definer set search_path='' as $$
select j.title::text, c.name::text,j.location::text,left(j.description,3500),j.application_url::text,s.last_verified_at
from public.jobs j join public.companies c on c.id=j.company_id
join public.application_schemas s on s.id=j.application_schema_id and s.job_id=j.id
where j.is_active and j.auto_apply_eligible and s.valid and s.supports_file_upload and s.supports_auto_submit
and not s.captcha_detected and not s.login_required and s.last_verified_at>now()-interval '48 hours'
and j.application_url ~ '^https://(job-boards[.]greenhouse[.]io|boards[.]greenhouse[.]io|jobs[.]ashbyhq[.]com)/'
and j.location ~* 'argentina|buenos aires|latam|latin america|south america|méxico|mexico|colombia|brazil|brasil|per[uú]|chile|uruguay|paraguay|venezuela|ecuador|costa rica|montevideo|bogot[aá]|s[aã]o paulo|medell[ií]n|bolivia|guatemala|panam[aá]'
order by (j.location ~* 'argentina|buenos aires') desc,s.last_verified_at desc,j.id
limit 1000
$$;
revoke all on function public.aplica_public_jobs() from public;
grant execute on function public.aplica_public_jobs() to anon,authenticated,service_role;
