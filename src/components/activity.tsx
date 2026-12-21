import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, CheckCircle2, Clock3, CircleAlert } from "lucide-react";
import { listMyApplications } from "@/lib/auto-apply.supabase";
import { applicationStatusLabel, isInProgress, needsAttention } from "@/lib/auto-apply/application-status";

export type Attempt=Awaited<ReturnType<typeof listMyApplications>>[number];
export function useActivity(id:string){
 return useQuery({queryKey:["my-applications",id],queryFn:listMyApplications,refetchInterval:15000});
}
export function Status({status}:{status:string}){
 const done=status==="verified";
 const pending=isInProgress(status);
 const Icon=done?CheckCircle2:pending?Clock3:CircleAlert;
 return <span className={"app-status "+(done?"sent":pending?"pending":"review")}><Icon size={15} aria-hidden/>{applicationStatusLabel(status)}</span>
}
export function dateText(value:string|null){
 return value?new Date(value).toLocaleString("es-AR",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}):"";
}
export function Activity({userId}:{userId:string}){
 const {data:rows,error}=useActivity(userId);
 const sent=rows?.filter(x=>x.status==="verified").length;
 const pending=rows?.filter(x=>isInProgress(x.status)).length;
 const review=rows?.filter(x=>needsAttention(x.status)).length;
 return <Link className="activity-box" to="/applications">
  <div className="flex items-center justify-between gap-2"><h2 className="font-semibold">Mis postulaciones</h2><ArrowUpRight size={19}/></div>
  {error?<p className="text-sm">Abrir el historial para volver a intentar</p>:!rows?<p className="text-sm">Cargando actividad…</p>:rows.length?
   <><p className="mt-2 text-xs text-muted-foreground">{sent} enviadas · {pending} en proceso · {review} para revisar</p>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
    <div className="min-w-0 text-sm"><strong className="block break-words">{rows[0].title}</strong>{rows[0].company}</div><Status status={rows[0].status}/></div></>:
    <p className="mt-2 text-sm text-muted-foreground">Acá vas a ver el último envío y el CV que recibió cada empresa.</p>}
 </Link>
}
