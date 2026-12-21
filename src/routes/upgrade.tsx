import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/aplica";
import { supabase } from "@/integrations/supabase/client";
import {useState} from "react";
import {getAutoApplyOverview} from "@/lib/auto-apply.supabase";
export const Route = createFileRoute("/upgrade")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/login" });
    return { user: data.user };
  },
  head: () => ({ meta: [{ title: "Planes — aplica" }] }), component: Upgrade,
});
function Upgrade() {
 const {user}=Route.useRouteContext();
 const [message,setMessage]=useState(""),[busy,setBusy]=useState(false);
 const access=useQuery({queryKey:["job-access",user.id],refetchInterval:20000,queryFn:async()=>{
  const {data,error}=await supabase.rpc("aplica_access" as never);
  if(error)throw error;
  return data as unknown as {invitePending?:boolean;code:string;confirmed:number;plan:string|null}
 }});
 const preferences=useQuery({queryKey:["plan-preferences",user.id],queryFn:async()=>{
   const {data}=await supabase.from("job_preferences").select("target_roles,target_locations").eq("user_id",user.id).maybeSingle();
   return [data?.target_roles?.[0],data?.target_locations?.[0]].filter(Boolean).join(" · ");
 }});
 const [sent,setSent]=useState(false);
 const confirmInvite=async()=>{
   if(!user.email||busy)return;
   setBusy(true);
   try{
     const {error}=await supabase.auth.signInWithOtp({email:user.email,options:{shouldCreateUser:false,emailRedirectTo:new URL(import.meta.env.BASE_URL+"upgrade",location.origin).href}});
     if(error)throw error;
     setSent(true);
   }catch{setMessage("No pudimos enviar el enlace. Podés seguir usando Aplica.")}
   finally{setBusy(false)}
 };
 const overview=useQuery({queryKey:["auto-apply-overview",user.id],enabled:!!access.data?.plan,queryFn:()=>getAutoApplyOverview()});
 const checkout=useQuery({queryKey:["checkout-ready",user.id],enabled:!!access.data&&!access.data.plan,refetchInterval:60000,retry:1,queryFn:async()=>{
   const {data,error}=await supabase.functions.invoke("aplica-checkout",{body:{action:"status"}});
   if(error) throw error;
   return data?.available===true;
 }});
 const link=access.data?new URL(import.meta.env.BASE_URL+"?ref="+access.data.code,window.location.origin).href:"";
 const n=access.data?.confirmed??0;
 const pay=async()=>{
   setBusy(true);setMessage("");
   try{
    const {data,error}=await supabase.functions.invoke("aplica-checkout",{body:{base:new URL(import.meta.env.BASE_URL,location.origin).href}});
    if(error)throw error;
    if(data.active){await access.refetch();return}
    if(data.url){location.assign(data.url);return}
    setMessage("Cobros en pausa hasta verificar la disponibilidad de Auto Apply. No se hizo ningún cargo.")
   }catch{setMessage("No se pudo abrir Mercado Pago. Volvé a intentar más tarde.")}
   finally{setBusy(false)}
 };
 return <main className="min-h-screen bg-surface px-5 py-6">
 <div className="mx-auto max-w-4xl"><div className="flex items-center justify-between"><Wordmark compact/><Link to="/applications" className="text-sm font-medium text-primary">Mis postulaciones</Link></div>
 <section className="mx-auto mt-12 max-w-2xl text-center">
 {preferences.data&&<p className="mb-3 break-words text-sm font-medium text-primary">{preferences.data}</p>}
 <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">{access.data?.plan?"Ya tenés acceso":"Elegí cómo postularte"}</h1>
 <p className="mt-4 text-muted-foreground">Adaptamos tu CV a cada aviso. Elegí los puestos o activá el envío automático. Solo descontamos el crédito cuando se confirma la recepción.</p>
 {access.error&&<p role="alert">No pudimos consultar tu plan. Tocá Actualizar acceso para reintentar.</p>}
 {access.data?.plan?<Button className="mt-6" asChild><Link to="/jobs">Ver mis oportunidades</Link></Button>:<>
 {new URLSearchParams(location.search).get("estado")==="revision"&&<p className="mt-4">Esperando confirmación de Mercado Pago. No vuelvas a pagar.</p>}
 </>}</section>
 {!access.data?.plan&&<div className="mt-9 grid items-start gap-5 md:grid-cols-2">
 <article className="rounded-2xl border bg-white p-6 sm:p-8"><h2 className="text-lg">Pase de 7 días</h2>
 <strong className="my-4 block text-3xl">ARS 14.900</strong><p>Hasta 25 envíos en 7 días desde la aprobación. Pago único, sin renovación automática.</p>
 <Button className="mt-6 w-full" disabled={busy||checkout.data!==true||!access.data||new URLSearchParams(location.search).get("estado")==="revision"} onClick={pay}>{busy?"Conectando…":checkout.isFetching&&checkout.data===undefined?"Verificando cobros…":checkout.data?"Pagar con Mercado Pago":"Cobros en pausa"}</Button>{checkout.data!==true&&!checkout.isFetching&&<p className="mt-3 text-sm">Podés desbloquear el plan gratuito con cinco invitados. No necesitás una tarjeta.</p>}</article>
 <article className="rounded-2xl border border-primary/40 bg-white p-6 sm:p-8"><h2 className="text-lg">Plan gratuito</h2><strong className="my-4 block text-3xl">{Math.min(n,5)} de 5 invitados</strong>
 <progress aria-label="Invitaciones confirmadas" max={5} value={Math.min(n,5)} className="mb-4 h-2 w-full accent-primary"/>
 <p>Cuando 5 personas nuevas se registren con tu enlace y confirmen su email, desbloqueás 5 envíos por semana.</p>
 {link&&<input aria-label="Tu enlace" readOnly onFocus={e=>e.target.select()} className="my-3 w-full rounded-lg border p-3" value={link}/>}
 <Button className="w-full" variant="outline" disabled={!link} onClick={async()=>{try{await navigator.clipboard.writeText(link);setMessage("Enlace copiado.")}catch{setMessage("Seleccioná el enlace y copialo manualmente.")}}}>Copiar invitación</Button></article></div>}
 {access.data?.plan&&<section className="mx-auto mt-7 max-w-xl rounded-2xl border bg-white p-6">
   <h2 className="text-xl font-semibold">{access.data.plan==="invited"?"Plan por invitaciones":"Pase de 7 días"}</h2>
   {overview.data?.available!=null&&<p className="mt-3">{overview.data.available} de {overview.data.weeklyLimit} envíos disponibles · {overview.data.reserved} reservados</p>}
   {overview.data?.expires&&<p className="mt-2 text-sm text-muted-foreground">Vence el {new Date(overview.data.expires).toLocaleString("es-AR")}</p>}
   <p className="mt-4 text-sm text-muted-foreground">Los envíos pendientes reservan lugar. El crédito se descuenta cuando se confirma la recepción.</p>
   <Link to="/applications" className="mt-4 inline-block text-primary">Consultar mis envíos →</Link>
  </section>}
 {access.data?.invitePending&&<aside className="mx-auto mt-6 max-w-lg text-center text-sm">
   {sent?"Te mandamos un enlace para acreditar la invitación. Podés seguir usando Aplica.":<>
     <p>¿Querés darle crédito a quien te invitó? Es opcional y no afecta tu acceso.</p>
     <Button variant="ghost" disabled={busy} onClick={confirmInvite}>Confirmar mi invitación por email</Button>
   </>}
 </aside>}
 <p role="status" className="my-4 text-center">{message}</p>
 <div className="flex flex-wrap justify-center gap-4"><Button variant="ghost" asChild><Link to="/"><ArrowLeft/>Volver al inicio</Link></Button><Button variant="outline" onClick={()=>void access.refetch()}>Actualizar acceso</Button></div>
 </div></main>
}
