import {useEffect,useState,useMemo} from "react";
import { Link } from "@tanstack/react-router";

type Job={verifiedAt?:string;title:string;company:string;location:string;description:string;applicationUrl:string};
const normalize=(s:string)=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
export function verified(j:Job){return !!j.verifiedAt && Date.now()-Date.parse(j.verifiedAt)<48*3600000}
function safeJob(j:Job){
 try {
  const u=new URL(j.applicationUrl);
  return ["https://job-boards.greenhouse.io","https://boards.greenhouse.io","https://jobs.ashbyhq.com"].includes(u.origin)&&!u.username&&!u.password&&
   [j.title,j.location,j.company].every(v=>typeof v==="string"&&v.trim().length>0);
 } catch {return false}
}
async function loadBoard(){
 const local=new URL(import.meta.env.BASE_URL+"bolsa.json",location.origin);
 const published="https://agrodeo.github.io/aplica-career-path/bolsa.json";
 for(const source of new Set([local.href,published])){
  try{
   const r=await fetch(source,{cache:"no-cache",credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(6000)});
   if(!r.ok)continue;
   const d=await r.json();
   const age=Date.now()-Date.parse(d.asOf);
   if(!Array.isArray(d.jobs)||!Number.isFinite(age)||age>36*3600000||age< -300000)continue;
   const jobs:Job[]=d.jobs.filter(safeJob);
   if(jobs.length)return {jobs,asOf:d.asOf as string};
  }catch{ /* A host may serve the SPA shell instead of the scheduled snapshot. */ }
 }
 const {data,error}=await supabase.rpc("aplica_public_jobs" as never);
 if(error||!Array.isArray(data))throw Error("Inventario no disponible");
 const jobs=(data as Job[]).filter(safeJob).map(j=>({...j,description:j.description??""}));
 return {jobs,asOf:new Date().toISOString()};
}
export function useBoard(){
 const [board,setBoard]=useState<{jobs:Job[];asOf:string}|null>(null);
 useEffect(()=>{let live=true;
 void loadBoard().then(d=>{if(live)setBoard(d)}).catch(()=>{if(live)setBoard({jobs:[],asOf:""})});
 return()=>{live=false}},[]);
 return board
}
export function Board({board,company=""}:{board:ReturnType<typeof useBoard>;company?:string}){
 const [query,setQuery]=useState(company),[limit,setLimit]=useState(6);
 const [onlyChecked,filterChecked]=useState(!!company);
 const jobs=board?.jobs.filter(j=>(!company||query!==company||normalize(j.company)===normalize(company))&&(!onlyChecked||verified(j))&&normalize(j.title+" "+j.company+" "+j.location).includes(normalize(query.trim())))??[];
 return <section id="vacantes" className="mx-auto max-w-5xl px-5 pb-24">
 <p className="text-sm text-primary">Búsqueda laboral · LATAM</p>
 <h2 className="my-3 text-3xl font-medium tracking-tight">Explorá las vacantes</h2>
 <p className="mb-5 text-sm text-muted-foreground">{!board?"Buscando vacantes…":board.asOf?board.jobs.length+" avisos consultados el "+new Date(board.asOf).toLocaleString("es-AR")+". Verificá el estado en el aviso original.":"Sin actualización disponible."} Los enlaces abren el formulario oficial. El envío automático requiere acceso y un formulario compatible.</p>
 {(query||onlyChecked)&&<button className="mb-3 text-sm font-medium text-primary" onClick={()=>{setQuery("");filterChecked(false);setLimit(6)}}>Limpiar filtros</button>}
 <input aria-label="Filtrar puestos" className="w-full rounded-xl border bg-white p-4 text-base focus:outline-primary" placeholder="Puesto, empresa o ubicación" value={query} onChange={e=>{setQuery(e.target.value);setLimit(6)}}/>
 <div className="mt-4 flex flex-wrap items-center gap-3 text-sm"><label className="flex items-center gap-2"><input type="checkbox" checked={onlyChecked} onChange={e=>{filterChecked(e.target.checked);setLimit(6)}}/>Solo formularios verificados</label><span aria-live="polite">{jobs.length} resultados</span></div>
 {onlyChecked&&<p className="mt-2 text-sm text-muted-foreground">Aplica revisó el formulario en las últimas 48 horas. Puede pedirte respuestas adicionales.</p>}
 {jobs.slice(0,limit).map(j=><article key={j.applicationUrl} className="flex flex-wrap items-center justify-between gap-4 border-b py-5">
 <div className="min-w-0 flex-1 basis-64"><b className="capitalize text-primary">{j.company}</b><h3 className="my-1 text-lg font-medium">{j.title}</h3><span className="text-sm text-muted-foreground">{j.location}</span>{verified(j)&&<span className="block text-xs font-medium text-emerald-800">Formulario verificado · {new Date(j.verifiedAt!).toLocaleDateString("es-AR")}</span>}</div>
 <a className="text-sm underline" href={j.applicationUrl} target="_blank" rel="noopener noreferrer">Ver aviso ↗</a>
 <Link className="rounded-lg bg-primary px-4 py-3 text-sm text-white" to="/onboarding" onClick={()=>{sessionStorage.setItem("aplica-post",JSON.stringify(j));sessionStorage.setItem("aplica-new-post","1")}}>Probar con mi CV</Link></article>)}
 {board&&jobs.length===0&&<p className="py-6">No encontramos avisos con ese filtro. Probá otra búsqueda.</p>}
 {jobs.length>limit&&<button className="mt-5 font-medium text-primary" onClick={()=>setLimit(n=>n+12)}>Mostrar más ({jobs.length-limit})</button>}
 </section>
}
export function selectedPost():Job|null{
 try{
  const j=JSON.parse(sessionStorage.getItem("aplica-post")||"null");
  if(!j)return null;
  const u=new URL(j.applicationUrl);
  return ["https://job-boards.greenhouse.io","https://boards.greenhouse.io","https://jobs.ashbyhq.com"].includes(u.origin)&&!u.username&&!u.password?j:null
 }catch{return null}
}
const groups=["analista analyst","ventas sales comercial","ingeniero engineer ingeniera","desarrollador developer","datos data","contabilidad accounting","finanzas finance financiero financiera","pasantia pasante internship intern","producto product","diseño designer design","soporte support","clientes customer","publicidad advertising","recursos humanos hr","remoto remote","hibrido hybrid","presencial onsite","jr junior","sr senior"];
const clean=(x:string)=>" "+normalize(x).replace(/[^a-z0-9+#]+/g," ").trim()+" ";
const aliases=groups.map(g=>normalize(g).split(" "));
function includesTerm(s:string,t:string){
 const key=clean(t).trim();
 return !!key&&(aliases.find(g=>g.includes(key))??[key]).some(word=>s.includes(" "+word+" "))
}
function Matches({role,skills,place,modes,chosen,pick}:{role:string;skills:string[];place:string;modes:string[];chosen:Job|null;pick:(j:Job)=>void}){
 const board=useBoard();
 const [more,expand]=useState(false);
 const results=useMemo(()=>{
  const words=[...new Set(clean(role).trim().split(" ").filter(w=>w.length>1&&!/^(de|en|para|con|the|of|and|del|la|las|los|el|senior|junior|sr|jr|intern|pasante)$/.test(w)))];
  const city=clean(place).trim();
  return (board?.jobs??[]).filter(j=>j.applicationUrl!==chosen?.applicationUrl).map(j=>{
   const title=clean(j.title),where=clean(j.location),text=title+clean(j.description);
   const hits=words.filter(w=>includesTerm(title,w));
   const shared=skills.filter(s=>includesTerm(text,s));
   const local=city&&where.includes(" "+city+" ");
   const mode=modes.find(m=>includesTerm(where+title,m));
   const reasons=[...hits,...shared.slice(0,4),...(local?[place]:[]),...(mode?[mode]:[])];
   const score=(verified(j)?1:0)+hits.length*6+Math.min(shared.length,5)*2+(local?5:0)+(mode?2:0)+(title===clean(role)?9:0);
   return {j,reasons,score,relevant:hits.length>0||shared.length>=2||(!words.length&&includesTerm(title,role))}
  }).filter(x=>x.relevant).sort((a,b)=>b.score-a.score)
 },[board,role,skills,place,modes,chosen?.applicationUrl]);
 return <section aria-label="Vacantes sugeridas" className="space-y-2">
 <h3 className="font-semibold">{chosen?"Compará con otras vacantes":"Elegí una vacante para adaptar tu perfil"}</h3>
 <p className="text-sm text-muted-foreground">{!board?"Buscando avisos…":results.length?"Ordenadas por coincidencias de puesto, habilidades y preferencias. Revisá los requisitos y el país antes de postularte.":"Sin coincidencias claras. Probá otro puesto o pegá el aviso abajo."}</p>
 {results.slice(0,more?10:3).map(({j,reasons})=><button type="button" key={j.applicationUrl} className="block w-full rounded-xl border bg-white p-3 text-left text-sm hover:border-primary" onClick={()=>{pick(j);expand(false)}}>
 <b className="block">{j.title}</b><span className="capitalize">{j.company} · {j.location}</span>
 <span className="mt-1 block text-primary">{reasons.length?"Coincide en "+reasons.join(" · "):"Puesto similar"} · {verified(j)?"Formulario verificado · ":""}Elegir →</span></button>)}
 {results.length>3&&!more&&<button type="button" className="text-sm underline" onClick={()=>expand(true)}>Ver más coincidencias</button>}
 </section>
}
export function Preview({role,skills,experience,place,modes}:{role:string;skills:string[];experience:string;place:string;modes:string[]}){
 const [chosen,setChosen]=useState(()=>selectedPost());
 const [post,setPost]=useState(()=>chosen?.description||"");
 const target=chosen?.title||role;
 const matches=<Matches role={role} skills={skills} place={place} modes={modes} chosen={chosen} pick={j=>{
   sessionStorage.setItem("aplica-post",JSON.stringify(j));setChosen(j);setPost(j.description);
   document.querySelector(".sheet-step-body")?.scrollTo(0,0);window.scrollTo(0,0)
 }}/>;
 const terms=new Set<string>(normalize(target+" "+post).split(/[^a-z0-9+#]+/).filter(v=>v.length>2));
 const rank=(x:string)=>normalize(x).split(/[^a-z0-9+#]+/).filter(v=>terms.has(v)).length;
 const lines=experience.split(/\n|(?<=[.!?])\s+/).map(l=>l.trim()).filter(Boolean).sort((a,b)=>rank(b)-rank(a));
 const matched=skills.filter(x=>includesTerm(clean(target+" "+post),x));
 return <div className="space-y-4">
 {!chosen&&matches}
 {chosen&&<a target="_blank" rel="noopener noreferrer" className="inline-block text-sm font-medium text-primary underline" href={chosen.applicationUrl}>Abrir formulario de {chosen.company} · {chosen.title} ↗</a>}
 <p>Para <b>{target}</b>, priorizamos las habilidades y los logros que aparecen en tu perfil y en el aviso. Probá con otra descripción para comparar.</p>
 <textarea className="w-full rounded-xl border p-3 text-base" aria-label="Aviso" placeholder="Pegá el aviso para afinar la vista previa" rows={4} maxLength={10000} value={post} onChange={e=>setPost(e.target.value)}/>
 <div className="rounded-xl border bg-white p-5"><small>VISTA PREVIA · {post?"SEGÚN EL AVISO":"SEGÚN EL PUESTO"}</small>
 <h3 className="my-2 text-xl font-semibold">{target}</h3><p>{matched.length?matched.join(" · "):"Sin coincidencias directas entre tus habilidades y este texto."}</p>
 <ul className="mt-3 list-disc space-y-1 pl-4">{lines.slice(0,3).map((l,i)=><li key={i}>{l}</li>)}</ul>
 {!lines.length&&<p>Agregá un logro o experiencia en el paso anterior para ver cómo se ordena.</p>}</div>
 <p className="text-sm">Revisá los datos antes de seguir. Es una vista parcial. Todavía no enviaste nada.</p>{chosen&&matches}</div>
}

import {supabase} from "@/integrations/supabase/client";
export function usePaused(){
 const [paused,set]=useState(false);
 useEffect(()=>{let live=true;
 const check=async()=>{try{
 const r=await supabase.rpc("aplica_ready" as never);
 if(live)set(!!r.error||!r.data)
 }catch{if(live)set(true)}};
 void check();return()=>{live=false}},[]);
 return paused
}
export function PauseNotice(){
 return <div role="status" className="bg-violet-50 px-5 py-3 text-center text-sm text-violet-950">Registro y envíos automáticos en pausa. Podés revisar tu perfil y <a className="underline" href={import.meta.env.BASE_URL+"#vacantes"}>postularte en la web de cada empresa</a>.</div>
}
