import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft,Check,Copy,MessageCircle,Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/aplica";
import { supabase } from "@/integrations/supabase/client";
import {useEffect,useState} from "react";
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
 const checkout=useQuery({queryKey:["checkout-ready",user.id],enabled:!!access.data,refetchInterval:20000,retry:1,queryFn:async()=>{
   const {data,error}=await supabase.functions.invoke("aplica-checkout",{body:{action:"status"}});
   if(error) throw error;
   return {syncFailed:data?.syncFailed,state:data?.state==="cancelled"?undefined:data?.state,agreement:data?.agreement,plan:data?.plan,next:data?.next,initial:data?.initial,available:data?.available===true&&Number.isInteger(data.amount),amount:Number(data?.amount),
     ends:data?.deadline ? Date.now()+Date.parse(data.deadline)-Date.parse(data.serverTime) : 0};

 }});
 const link=access.data?new URL(import.meta.env.BASE_URL+"?ref="+access.data.code,window.location.origin).href:"";
 const n=access.data?.confirmed??0;
 const [now,setNow]=useState(Date.now);
 const ends=checkout.data?.ends??0;
 const left=Math.max(0,Math.ceil((ends-now)/1000));
 useEffect(()=>{
   if(!ends)return;
   const tick=()=>{setNow(Date.now());if(Date.now()>=ends){clearInterval(timer);void checkout.refetch();}};
   const timer=setInterval(tick,1000);
   return ()=>clearInterval(timer);
 },[ends]);
 const clock=[Math.floor(left/3600),Math.floor(left/60)%60,left%60].map(x=>String(x).padStart(2,"0")).join(":");
 const [monthly,setMonthly]=useState(false);
 const [accepted,setAccepted]=useState("");
 const [confirmCancel,setConfirmCancel]=useState(false);
 const regular=monthly?39900:14900;
 const discount=!!checkout.data?.available&&checkout.data.amount===11920&&left>0;
 const amount=discount?regular*0.8:regular;
 const plan=monthly?"monthly_ar":"weekly_ar";
 const consentKey=plan+"-"+amount;
 const ready=!!checkout.data?.available&&(!ends||left>0)&&!checkout.isError;
 const ars=(value:number)=>"ARS "+value.toLocaleString("es-AR");
 const period=monthly?"mes":"semana";
 const current=checkout.data;
 const review=!!current?.state;
 const manage=async(action:"cancel"|"resume")=>{
   if(busy||!current?.agreement)return;
   setBusy(true);setMessage("");
   try{
     const {data,error}=await supabase.functions.invoke("aplica-checkout",{body:{action,agreement:current.agreement}});
     if(error)throw error;
     if(data?.url){location.assign(data.url);return}
     if(data?.cancelled)setMessage("Cancelación confirmada. No habrá nuevos cobros.");
     else setMessage("Revisá el estado de la suscripción antes de continuar.");
     setConfirmCancel(false);
     await Promise.all([checkout.refetch(),access.refetch()]);
   }catch{setMessage("No pudimos confirmar el cambio. Actualizá el estado del pago antes de reintentar.")}
   finally{setBusy(false)}
 };
 const whatsapp="https://wa.me/?text="+encodeURIComponent("¿Buscás trabajo? Aplica adapta tu CV a cada vacante. Si te registrás con mi enlace y confirmás la invitación, me ayudás a desbloquear envíos gratis. "+link);
 const pay=async()=>{
   if(!ready||busy||review||accepted!==consentKey)return;
   setBusy(true);setMessage("");
   try{
    const {data,error}=await supabase.functions.invoke("aplica-checkout",{body:{action:"subscribe",plan,consent:true,expected:amount,base:new URL(import.meta.env.BASE_URL,location.origin).href}});
    if(error)throw error;
    if(data.active){await access.refetch();return}
    if(data.changed){setAccepted("");await checkout.refetch();setMessage("La oferta venció. Revisá el nuevo precio antes de pagar.");return}
    if(data.url){location.assign(data.url);return}
    await checkout.refetch();setMessage("Revisá el estado de tu suscripción antes de reintentar.")
   }catch{void checkout.refetch();setMessage("No se pudo abrir Rebill. Volvé a intentar más tarde.")}
   finally{setBusy(false)}
 };
 return <main className="min-h-screen bg-surface px-5 py-6">
 <div className="mx-auto max-w-4xl"><div className="flex items-center justify-between"><Wordmark compact/><Link to="/applications" className="text-sm font-medium text-primary">Mis postulaciones</Link></div>
 <section className="mx-auto mt-12 max-w-2xl text-center">
 {preferences.data&&<p className="mb-3 break-words text-sm font-medium text-primary">{preferences.data}</p>}
 <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">{access.data?.plan?"Ya tenés acceso":"Activá tus postulaciones"}</h1>
 <p className="mt-4 text-muted-foreground">Adaptamos tu CV a cada aviso. Elegí los puestos o activá el envío automático. Cada envío confirmado usa un crédito.</p>
 {access.error&&<p role="alert">No pudimos consultar tu plan. Tocá Actualizar acceso para reintentar.</p>}
 {access.data?.plan?<Button className="mt-6" asChild><Link to="/jobs">Ver mis oportunidades</Link></Button>:<>
 {review&&<p className="mt-4">El acceso se activa cuando Rebill confirma el cobro.</p>}
 </>}</section>
 {(checkout.isError||current?.syncFailed)&&<p className="mt-4 text-center" role="alert">No pudimos consultar tu plan. Actualizá el acceso antes de volver a pagar.</p>}
 {review&&<section className="mx-auto mt-6 max-w-xl rounded-2xl border bg-white p-6">
   <h2 className="font-semibold">{current.plan==="monthly_ar"?"Suscripción mensual":"Pase de 7 días"}</h2>
   <p className="mt-2 text-sm">{current.state==="creating"?"Estamos preparando el pago.":current.state==="paused"?"Pausada en Rebill.":current.state==="pending"?"Estamos esperando que Rebill confirme el pago.":"Renovación automática activa."}</p>
   {current.state==="pending"&&<p className="mt-2 text-sm">{current.plan==="monthly_ar"?"Primer mes por "+ars(current.initial)+". Después, ARS 39.900 por mes.":"Pago único de "+ars(current.initial)+". Sin renovación."}</p>}
   {current.next&&current.state==="authorized"&&<p className="mt-2 text-sm">Próxima renovación el {new Date(current.next).toLocaleDateString("es-AR")} por {ars(current.plan==="monthly_ar"?39900:14900)}.</p>}
   {current.state==="pending"&&!current.syncFailed&&<Button disabled={busy} className="mt-4" onClick={()=>manage("resume")}>Continuar en Rebill</Button>}
   {current.agreement&&!confirmCancel&&<Button variant="ghost" className="mt-4" disabled={busy} onClick={()=>setConfirmCancel(true)}>{current.state==="pending"?"Descartar solicitud":"Cancelar suscripción"}</Button>}
   {current.agreement&&confirmCancel&&<div className="mt-4 space-y-3"><p>¿Confirmás la cancelación? Conservás los envíos disponibles hasta el final del período pagado.</p>
     <Button disabled={busy} onClick={()=>manage("cancel")}>Confirmar cancelación</Button>
     <Button variant="ghost" disabled={busy} onClick={()=>setConfirmCancel(false)}>Volver</Button></div>}
 </section>}
 <p role="status" className="my-4 text-center">{message}</p>
 {!access.data?.plan&&<div className="mt-8 grid gap-4 md:grid-cols-2">
   {!review&&<article className="flex min-w-0 flex-col rounded-3xl border border-primary/30 bg-white p-6 shadow-sm sm:p-8">
     <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
       {["7 días","Mensual"].map((label,i)=><button key={label} type="button" aria-pressed={monthly===!!i} onClick={()=>{setMonthly(!!i);setAccepted("")}} disabled={busy}
         className={"rounded-lg py-3 text-sm font-medium "+(monthly===!!i?"bg-white text-primary shadow-sm":"text-muted-foreground")}>{label}</button>)}
     </div>
     <div className="flex items-center justify-between gap-2">
       <h2 className="text-lg font-semibold">{monthly?"100 envíos por mes":"25 envíos en 7 días"}</h2>
       {discount&&<span className="rounded-full bg-primary px-3 py-1 text-sm font-semibold text-white">{Math.round(100*(1-amount/regular))}% menos</span>}
     </div>
     <div className="mt-5 flex flex-wrap items-baseline gap-x-3">
       <strong className="text-3xl tracking-tight">{ars(amount)}</strong>
       {discount&&<s className="text-sm text-muted-foreground">{ars(regular)}</s>}
     </div>
     <p className="mt-1 text-sm text-muted-foreground">{monthly?(discount?"Primer mes":"Por "+period)+" · Renovación automática":"Pago único · Sin renovación"}</p>
     {discount&&<div className="mt-5 rounded-xl bg-primary/5 p-4 text-sm text-primary">
       <p className="font-medium">Ahorrás {ars(regular-amount)} en tu primer período</p>
       <p className="mt-1 flex items-center gap-2"><Clock3 size={16}/> La oferta termina en <strong className="tabular-nums">{clock}</strong></p>
     </div>}
     <div className="my-6 space-y-3 text-sm">
       {[monthly?"Cancelá desde tu cuenta cuando quieras":"Acceso durante 7 días","Un CV adaptado a cada vacante","Seguimiento de cada postulación"].map(t=><p key={t} className="flex items-center gap-2"><Check className="size-4 text-primary"/>{t}</p>)}
     </div>
     {ready&&<label className="mb-4 flex items-start gap-3 text-sm leading-5"><input className="mt-1 size-4 shrink-0 accent-primary" type="checkbox" checked={accepted===consentKey} onChange={e=>setAccepted(e.target.checked?consentKey:"")}/>
       <span>Acepto pagar {ars(amount)} {monthly?"ahora y "+ars(regular)+" cada mes hasta que cancele.":"una sola vez por 7 días."}</span></label>}
     <Button className="mt-auto min-h-12 w-full" disabled={busy||!ready||!access.data||review||accepted!==consentKey} onClick={pay}>
       {review?"Pago en revisión":busy?"Conectando…":checkout.isFetching&&!ready?"Verificando cobros…":ready?"Pagar con Rebill":"Cobros en pausa"}
     </Button>
     <p className="mt-3 text-center text-xs text-muted-foreground">{ready?"El período empieza con el pago aprobado.":"Podés activar el plan por invitaciones sin tarjeta."}</p>
   </article>}
   <article className="flex min-w-0 flex-col rounded-3xl border bg-white p-6 sm:p-8">
     <h2 className="text-lg font-semibold">Invitá a 5 amigos</h2>
     <strong className="mt-5 text-3xl tracking-tight">Gratis</strong>
     <p className="mt-1 text-sm text-muted-foreground">5 envíos por semana · Sin tarjeta</p>
     <div className="my-5">
       <div className="mb-2 flex gap-1.5" aria-hidden="true">{[1,2,3,4,5].map(i=><span key={i} className={"h-2 flex-1 rounded-full "+(i<=n?"bg-primary":"bg-muted")}/>)}</div>
       <strong className="text-sm" aria-live="polite">{Math.min(n,5)} de 5 invitados</strong>
       <p className="mt-2 text-sm leading-6">Compartí tu enlace. Cada amigo nuevo que se registre y confirme la invitación por email suma uno. Al quinto, el plan se activa solo.</p>
     </div>
     {link&&<div className="mt-auto flex items-center gap-1 rounded-xl border p-1">
       <input aria-label="Tu enlace" readOnly onFocus={e=>e.target.select()} className="min-w-0 flex-1 bg-transparent px-2 text-sm" value={link}/>
       <Button variant="ghost" size="sm" onClick={async()=>{try{await navigator.clipboard.writeText(link);setMessage("Enlace copiado.")}catch{setMessage("Seleccioná el enlace y copialo manualmente.")}}}><Copy/>Copiar</Button>
     </div>}
     {link&&<Button variant="outline" className="mt-3 min-h-12 w-full text-primary" asChild><a href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle/>Compartir por WhatsApp</a></Button>}
   </article>
 </div>}
 {access.data?.plan&&<section className="mx-auto mt-7 max-w-xl rounded-2xl border bg-white p-6">
   <h2 className="text-xl font-semibold">{access.data.plan==="invited"?"Plan por invitaciones":access.data.plan==="monthly_ar"?"Plan mensual":access.data.plan==="weekly_ar"?"Pase de 7 días":"Pase de 7 días"}</h2>
   {overview.data?.available!=null&&<p className="mt-3">{overview.data.available} de {overview.data.weeklyLimit} envíos disponibles · {overview.data.reserved} reservados</p>}
   {overview.data?.expires&&<p className="mt-2 text-sm text-muted-foreground">Período pagado hasta el {new Date(overview.data.expires).toLocaleString("es-AR")}</p>}
   <p className="mt-4 text-sm text-muted-foreground">Los envíos pendientes reservan lugar. El crédito se descuenta cuando se confirma la recepción.</p>
   <Link to="/applications" className="mt-4 inline-block text-primary">Consultar mis envíos →</Link>
  </section>}
 {access.data?.invitePending&&<aside className="mx-auto mt-6 max-w-lg text-center text-sm">
   {sent?"Te mandamos un enlace para acreditar la invitación. Podés seguir usando Aplica.":<>
     <p>¿Querés darle crédito a quien te invitó? Es opcional y no afecta tu acceso.</p>
     <Button variant="ghost" disabled={busy} onClick={confirmInvite}>Confirmar mi invitación por email</Button>
   </>}
 </aside>}
 <div className="flex flex-wrap justify-center gap-4"><Button variant="ghost" asChild><Link to="/"><ArrowLeft/>Volver al inicio</Link></Button><Button variant="outline" onClick={()=>void access.refetch()}>Actualizar acceso</Button></div>
 </div></main>
}
