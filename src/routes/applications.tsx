import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { PageShell, SiteHeader } from "@/components/aplica";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { getApplicationResume } from "@/lib/auto-apply.supabase";
import { applicationAction, matchesApplicationFilter, needsAttention, type ApplicationFilter } from "@/lib/auto-apply/application-status";
import { Status, dateText, useActivity, type Attempt } from "@/components/activity";
import { Search, FileText, ArrowUpRight, RefreshCw } from "lucide-react";

export const Route = createFileRoute("/applications")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/login" });
    return { user: data.user };
  },
  head: () => ({ meta: [{ title: "Tus postulaciones — aplica" }] }),
  component: Applications,
});
const filters: ApplicationFilter[] = ["Todas", "Enviadas", "En proceso", "Necesitan atención"];
function Applications() {
 const {user}=Route.useRouteContext();
 const [filter,setFilter]=useState<ApplicationFilter>("Todas");
 const [search,setSearch]=useState("");
 const [source,setSource]=useState("all");
 const query=useActivity(user.id);
 const applications=query.data??[];
 const normalize=(s:string)=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 const results=applications.filter(a=>
  (source==="all"||a.automatic===(source==="automatic"))&&
  normalize([a.title,a.company,a.location,a.reference].join(" ")).includes(normalize(search.trim())));
 const filtered=results.filter(a=>matchesApplicationFilter(a.status,filter));
 return <div className="min-h-screen"><SiteHeader/><PageShell className="max-w-[1050px]">
  <div className="flex flex-wrap items-center justify-between gap-4">
    <div><h1 className="page-head">Mis postulaciones</h1>
    <p className="mt-2 max-w-xl text-sm text-muted-foreground">Solo los envíos confirmados usan un crédito. {applications.length>=200?"Ves los 200 intentos más recientes.":""}</p></div>
    <Button asChild><Link to="/jobs">Ver vacantes <ArrowUpRight/></Link></Button>
  </div>
  <div className="mt-7 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
    <label className="flex items-center gap-2 rounded-xl border px-3"><Search size={18} className="shrink-0 text-muted-foreground"/><input className="h-11 min-w-0 flex-1 outline-none" type="search" aria-label="Buscar postulaciones" placeholder="Puesto, empresa o ubicación" value={search} onChange={e=>setSearch(e.target.value)}/></label>
    <select aria-label="Origen del envío" value={source} onChange={e=>setSource(e.target.value)} className="h-11 rounded-xl border bg-background px-3 text-sm"><option value="all">Todos los envíos</option><option value="automatic">Automáticos</option><option value="selected">Elegidos por mí</option></select>
    <Button variant="outline" className="h-11" disabled={query.isFetching} onClick={()=>void query.refetch()}><RefreshCw size={16}/>Actualizar</Button>
  </div>
  <div className="segment history-tabs mt-5" role="group" aria-label="Filtrar postulaciones">
   {filters.map(f=><button key={f} aria-label={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f} <b>{query.isPending||query.error?"–":results.filter(a=>matchesApplicationFilter(a.status,f)).length}</b></button>)}
  </div>
  {query.isPending?<p role="status" className="py-12">Cargando postulaciones…</p>:query.error?
    <div role="alert" className="py-12">No pudimos cargar tus postulaciones. <Button variant="outline" onClick={()=>void query.refetch()}>Reintentar</Button></div>:
   filtered.length?<div className="mt-4 divide-y" aria-live="polite">{filtered.map(a=><ApplicationRow key={a.id} a={a}/>)}</div>:
   <div className="my-8 rounded-2xl bg-surface px-5 py-14 text-center">
    <h2 className="font-semibold">{!applications.length?"Todavía no enviaste postulaciones con Aplica.":!results.length?"No encontramos postulaciones con esos filtros.":"No hay postulaciones con este estado."}</h2>
    {applications.length?<Button className="mt-5" variant="outline" onClick={()=>{setSearch("");setSource("all");setFilter("Todas")}}>Quitar filtros</Button>:
      <><p className="mx-auto my-4 max-w-sm text-sm text-muted-foreground">Elegí una vacante o activá la postulación automática. Cuando empiece el envío, vas a poder seguirlo acá.</p><Button asChild variant="outline"><Link to="/jobs">Ir a mis vacantes</Link></Button></>}
   </div>}
 </PageShell></div>;
}
function ApplicationRow({a}:{a:Attempt}){
 const resume=useMutation({mutationFn:()=>getApplicationResume(a.id),onSuccess:url=>window.location.assign(url)});
 const action=applicationAction(a.errorCode,a.status);
 const url=a.applicationUrl?.startsWith("https://")?a.applicationUrl:null;
 const short=(a.company||a.title).split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase();
 return <article className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 py-6 sm:gap-5">
  <div aria-hidden className="grid size-10 place-items-center rounded-xl bg-surface text-xs font-bold text-muted-foreground">{short}</div>
  <div className="min-w-0 break-words">
   <div className="flex flex-wrap items-start justify-between gap-2">
    <div className="min-w-0"><h2 className="text-lg font-semibold leading-tight">{a.title}</h2>
    <p className="mt-1 text-sm">{[a.company,a.location].filter(Boolean).join(" · ")}</p></div>
    <Status status={a.status}/>
   </div>
   <p className="mt-3 text-xs text-muted-foreground">{[a.automatic===null?"":a.automatic?"Automática":"Elegida por vos",dateText(a.verifiedAt??a.submittedAt??a.queuedAt)].filter(Boolean).join(" · ")}</p>
   {action&&<p className="mt-3 max-w-2xl text-sm leading-6">{action}</p>}
   {a.reference&&a.status==="verified"&&<p className="mt-2 break-all text-xs text-muted-foreground">Referencia: {a.reference}</p>}
   <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-primary">
    {a.resumeVariantId&&<button className="flex items-center gap-1.5 py-2" disabled={resume.isPending} onClick={()=>resume.mutate()}><FileText size={16}/>{resume.isPending?"Abriendo CV…":"Ver CV utilizado"}</button>}
    {url&&a.status!=="expired"&&<a className="flex items-center gap-1 py-2" href={url} target="_blank" rel="noopener noreferrer">{needsAttention(a.status)?"Revisar en la empresa":"Ver aviso original"}<ArrowUpRight size={16}/></a>}
    {a.errorCode==="PROFILE_INCOMPLETE"&&<Link to="/profile">Revisar perfil</Link>}
   </div>
   {resume.error&&<p role="alert" className="mt-3 text-sm text-destructive">{resume.error.message}</p>}
   <details className="mt-2 text-sm"><summary className="cursor-pointer text-muted-foreground">Ver seguimiento</summary>
    <ol className="ml-1 mt-3 space-y-3 border-l-2 border-primary/25 pl-4">
     <li>En cola · {dateText(a.queuedAt)}</li>
     {a.submittedAt&&<li>Envío registrado · {dateText(a.submittedAt)}</li>}
     {a.status==="verified"?<li>Recepción confirmada · {dateText(a.verifiedAt)}</li>:a.status!=="queued"&&<li><Status status={a.status}/></li>}
    </ol>
   </details>
  </div>
 </article>
}
