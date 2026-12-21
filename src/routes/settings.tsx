import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { PageShell, SiteHeader } from "@/components/aplica";
import { AutoPilot } from "@/components/auto-pilot";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { getAutoApplyOverview } from "@/lib/auto-apply.supabase";

export const Route=createFileRoute("/settings")({
 ssr:false,
 beforeLoad:async()=>{
  const {data}=await supabase.auth.getUser();
  if(!data.user)throw redirect({to:"/login"});
  return {user:data.user};
 },
 head:()=>({meta:[{title:"Configuración · Aplica"}]}),component:Settings
});
function Settings(){
 const {user}=Route.useRouteContext();
 const cache=useQueryClient();
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const overview=useQuery({queryKey:["auto-apply-overview",user.id],queryFn:()=>getAutoApplyOverview()});
 const exit=async()=>{
  setBusy(true);setError("");
  try{
   const result=await supabase.auth.signOut({scope:"local"});
   if(result.error)throw result.error;
   cache.clear();
   for(const key of ["aplica-user-draft-v1","aplica-profile-draft-v1"])localStorage.removeItem(key);
   for(const key of ["aplica-post","aplica-new-post","aplica-ref"])sessionStorage.removeItem(key);
   window.location.replace(import.meta.env.BASE_URL);
  }catch{setError("No pudimos cerrar la sesión. Volvé a intentar.");setBusy(false)}
 };
 return <><SiteHeader/><PageShell className="max-w-[820px]">
  <h1 className="page-head">Configuración</h1>
  <p className="mt-2 break-all text-muted-foreground">{user.email}</p>
  <AutoPilot userId={user.id} authorized={overview.data?.consentGranted===true&&overview.data?.subscriptionStatus==="active"}/>
  <section className="flex flex-wrap items-center justify-between gap-4 border-y py-6">
   <div><h2 className="font-semibold">Plan e invitaciones</h2>
   <p className="mt-1 text-sm text-muted-foreground">{overview.isPending?"Consultando tu plan…":overview.error?"No pudimos consultar el plan.":overview.data?.subscriptionStatus==="active"?overview.data.planName:"Sin plan activo"}</p></div>
   <Button variant="outline" asChild><Link to="/upgrade">Administrar suscripción</Link></Button>
  </section>
  <section className="mt-7">
   <h2 className="font-semibold">Sesión en este dispositivo</h2>
   <p className="my-3 text-sm text-muted-foreground">Al salir se borra el borrador local. Tu perfil guardado y el historial quedan en tu cuenta. Si activaste el envío automático, pausalo arriba para detenerlo.</p>
   <Button variant="outline" disabled={busy} onClick={exit}>{busy?"Cerrando…":"Cerrar sesión"}</Button>
   {error&&<p role="alert">{error}</p>}
  </section>
 </PageShell></>
}
