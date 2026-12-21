import {db} from '../dist/supabase.js';
import {loadMasterProfile} from '../dist/application/prepare.js';
import {resolveAdapter} from '../dist/adapters/registry.js';
import {score} from './pilot-match.mjs';

const client=db();
const now=new Date().toISOString();
const fresh=new Date(Date.now()-48*3600000).toISOString();
async function read(query) {
  const {data,error}=await query;
  if(error) throw error;
  return data;
}
async function scan(a,jobs) {
  const profile=await loadMasterProfile(a.user_id);
  if(!profile.identity.firstName || !profile.identity.lastName || !profile.identity.email ||
    !(profile.experience.length || profile.education.length))return 'Completá tu perfil y tu experiencia o formación.';
  const skills=profile.skills.map(x=>x.name).filter(Boolean);
  const past=await read(client.from('application_attempts').select('job_id').eq('user_id',a.user_id));
  const seen=new Set(past.map(x=>x.job_id));
  const ranked=jobs.filter(j=>!seen.has(j.id)).map(j=>({j,n:score(j,a.prefs,skills)}))
    .filter(x=>x.n).sort((x,y)=>y.n-x.n);
  let queued=0,blocked=0;
  for(const {j} of ranked){
    const s=await read(client.from('application_schemas').select('*').eq('job_id',j.id)
      .eq('id',j.application_schema_id).gte('last_verified_at',fresh).maybeSingle());
    if(!s?.valid || !Array.isArray(s.fields) || !s.fields.length)continue;
    const adapter=resolveAdapter(j.application_url);
    const eligibility=await adapter.canSubmit({url:j.application_url,atsType:j.ats_type,fields:s.fields,
      valid:s.valid,supportsFileUpload:s.supports_file_upload,supportsAutoSubmit:s.supports_auto_submit,
      captchaDetected:s.captcha_detected,loginRequired:s.login_required,unknownRequiredFields:s.unknown_required_fields??[]},profile);
    if(!eligibility.eligible){blocked++;continue;}
    const {data,error}=await client.rpc('enqueue_aplica_auto',{p_user:a.user_id,p_job:j.id,p_token:a.token,p_url:j.application_url,p_schema:s.id});
    if(error){
      if(error.message.includes('Sin cupo'))return 'Llegaste al límite del plan.';
      throw error;
    }
    if(data==='paused')return 'Revisá el plan, tus preferencias y la autorización.';
    if(data==='limit')return queued?queued+' en cola.':'Límite de intentos alcanzado.';
    if(data==='queued' && ++queued>=a.daily_limit)break;
  }
  return queued?queued+' en cola.':blocked?'Hay formularios pendientes. Revisá las preguntas en Trabajos.':'Sin coincidencias nuevas listas para enviar.';
}
async function run(){
  if(process.env.DRY_RUN!=='false'||process.env.RUN_TARGET!=='applications')return;
  const pilots=await read(client.from('aplica_autopilot').select('*').eq('enabled',true).gt('valid_until',now)
    .order('last_scan',{ascending:true,nullsFirst:true}).limit(100));
  if(!pilots.length)return;
  const jobs=[];
  for(let offset=0;offset<10000;offset+=500){
    const page=await read(client.from('jobs').select('id,title,location,country,description,remote_type,employment_type,seniority,company_id,companies(name),application_url,ats_type,application_schema_id')
      .eq('is_active',true).eq('auto_apply_eligible',true).gte('last_verified_at',fresh)
      .order('discovered_at',{ascending:false}).order('id').range(offset,offset+499));
    jobs.push(...page);
    if(page.length<500)break;
  }
  let failures=0;
  for(const a of pilots){
    let last_result;
    try{last_result=await scan(a,jobs);}
    catch{failures++;last_result='No se pudo completar la revisión. Volvemos a intentar en el próximo ciclo.';}
    await read(client.from('aplica_autopilot').update({last_scan:now,last_result}).eq('user_id',a.user_id).eq('token',a.token));
  }
  console.log('Scans:',pilots.length,'Errors:',failures);
  if(failures)process.exitCode=1;
}
await run().catch(()=>{console.error('Autopilot scan unavailable');process.exitCode=1;});
