import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

type Pilot = {
  enabled:boolean; valid_until:string; daily_limit:number;
  last_scan:string|null; last_result:string|null; prefs:Record<string,unknown>;
};
const when=(iso:string)=>new Date(iso).toLocaleString("es-AR",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});

export function AutoPilot({userId,authorized}:{userId:string;authorized:boolean}) {
  const [open,setOpen]=useState(false);
  const [limit,setLimit]=useState(1);
  const [consent,setConsent]=useState(false);
  const state=useQuery({
    queryKey:["auto-pilot",userId],refetchInterval:60000,
    queryFn:async()=>{
      const [pilot,pref]=await Promise.all([
        supabase.from("aplica_autopilot" as never).select("enabled,valid_until,daily_limit,last_scan,last_result,prefs").eq("user_id",userId).limit(1),
        supabase.from("job_preferences").select("*").eq("user_id",userId).maybeSingle()
      ]);
      if(pilot.error||pref.error)throw new Error("No pudimos consultar los envíos automáticos.");
      return {current:pilot.data?.[0] as Pilot|undefined,p:pref.data};
    }
  });
  const p=state.data?.p;
  const a=state.data?.current;
  const active=!!a?.enabled && Date.parse(a.valid_until)>Date.now();
  const change=useMutation({
    mutationFn:async(enable:boolean)=>{
      const {error}=await supabase.rpc("set_aplica_autopilot" as never,
        {p_enabled:enable,p_limit:limit,p_prefs:enable?p:null} as never);
      if(error)throw new Error(error.message);
      await state.refetch();
      setConsent(false);setOpen(false);
    }
  });
  if(state.isLoading)return null;
  const modes=[p?.remote_allowed&&"Remoto",p?.hybrid_allowed&&"Híbrido",p?.onsite_allowed&&"Presencial"].filter(Boolean);
  const blocked=!authorized||!p?.target_roles?.length||!p.target_locations?.length||!modes.length||
    Number(p.minimum_salary)>0||!!p.excluded_industries?.length;
  const changed=active&&(!authorized||!p||JSON.stringify(a.prefs,Object.keys(a.prefs).sort())!==JSON.stringify(p,Object.keys(p).sort()));
  return <section className="my-6 rounded-2xl border border-primary/20 bg-primary/[.035] p-5 text-sm">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-base font-semibold">Postulación automática{active?(changed?" · En pausa":" · Activa"):""}</h2>
        <p className="mt-1 text-muted-foreground">{state.isError?state.error.message:active?
          changed?"Cambió tu perfil o autorización. Pausá y revisá las condiciones antes de reactivar.":
          "Hasta "+a.daily_limit+" cada 24 h · Hasta el "+when(a.valid_until):
          "Aplica busca y envía tu CV aunque cierres la página."}</p>
      </div>
      {active?<Button variant="outline" disabled={change.isPending} onClick={()=>change.mutate(false)}>Pausar envíos</Button>:
        state.isError?<Button onClick={()=>state.refetch()}>Reintentar</Button>:
        <Button variant="outline" aria-expanded={open} onClick={()=>{setConsent(false);setOpen(!open)}}>{open?"Cerrar":"Configurar envíos"}</Button>}
    </div>
    {active&&<div className="mt-3 text-xs leading-relaxed">
      {a.last_scan?"Última revisión · "+when(a.last_scan)+" · "+a.last_result:"Primera revisión pendiente. Podés cerrar la página."}{" "}
      <Link to="/applications" className="underline">Ver postulaciones</Link>
    </div>}
    {(open||active)&&p&&<div className="mt-4 break-words border-t pt-4 leading-relaxed">
      <strong>{p.target_roles.join(" · ")}</strong>
      <p>{p.target_locations.join(", ")} · {modes.join(", ")} · Afinidad mínima {Math.max(70,p.minimum_match_score??70)}%</p>
      {!!p.excluded_companies?.length&&<p>Empresas excluidas · {p.excluded_companies.join(", ")}</p>}
    </div>}
    {open&&!active&&(blocked?<p className="mt-3">Revisá los puestos, ubicaciones, modalidades y el permiso de envío en <Link to="/profile" className="underline">tu perfil</Link>. Por ahora, el envío automático no admite filtros de sueldo mínimo ni industrias excluidas.</p>:
      <div className="mt-4 space-y-4 leading-relaxed">
        <p>Buscamos en Greenhouse y Ashby con la página cerrada. Las revisiones se programan cada 20 minutos y pueden demorarse. El título debe incluir uno de tus puestos. Si falta una respuesta obligatoria, salteamos el aviso.</p>
        <label className="flex flex-wrap items-center gap-3">Intentos por cada 24 horas
          <select className="rounded-lg border bg-background px-4 py-2" value={limit} onChange={e=>{setLimit(Number(e.target.value));setConsent(false)}}>
            {[1,2,3].map(n=><option key={n}>{n}</option>)}
          </select>
        </label>
        <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 size-4 shrink-0 accent-primary" checked={consent} onChange={e=>setConsent(e.target.checked)}/>
          Autorizo a Aplica a enviar sin revisión previa mi CV adaptado, datos de contacto, respuestas confirmadas y textos de presentación basados en mi perfil a las empresas que coincidan con esta búsqueda.</label>
        <p className="text-xs text-muted-foreground">Dura hasta 7 días o hasta que venza tu plan. Usa el mismo cupo que los envíos manuales. Podés pausarlo en cualquier momento. Los envíos ya realizados no se pueden retirar.</p>
        <Button disabled={!consent||change.isPending} onClick={()=>change.mutate(true)}>Activar postulaciones</Button>
      </div>)}
    {change.isError&&<p role="alert" className="mt-3 text-destructive">{change.error.message}</p>}
  </section>;
}
