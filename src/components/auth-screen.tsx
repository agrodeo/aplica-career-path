import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Wordmark } from "./aplica";

import { useAplica } from "@/lib/aplica-store";
import { saveOnboarding } from "@/lib/onboarding.supabase";

function reviewedDraft(){
  try {
    const draft = JSON.parse(localStorage.getItem("aplica-profile-draft-v1") || "null");
    if (draft?.version===2 && draft.step===10 && draft.consents?.[0]===true && draft.consents[1]===true &&
      draft.profile?.email && draft.searchPreferences?.role && draft.selected) return draft;
  } catch { /* A missing draft should never block signup. */ }
  return null;
}

export function AuthScreen({ mode }: { mode: "login" | "signup" }) {
  const signup = mode === "signup";
  const navigate = useNavigate();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const {completeOnboarding} = useAplica();
  useEffect(()=>{
    if (!signup) return;
    const draft=reviewedDraft();
    if (draft){ setName(draft.profile.firstName); setEmail(draft.profile.email); }
  },[signup]);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    setPending(true); setMessage(null);
    try {
      const address=email.trim().toLowerCase();
      if(signup){
        const {data,error}=await supabase.functions.invoke("aplica-register",{
          body:{email:address,password,first_name:name.trim(),invite:sessionStorage.getItem("aplica-ref")}
        });
        if(error||!data?.created){
          const status=error?.context?.status;
          setMessage(status===429?"Demasiados intentos. Probá en 10 minutos.":status===422?
            "No pudimos crear la cuenta. Si ya tenés una, ingresá con tu contraseña.":status===400?
            "Revisá tu nombre, email y contraseña. Usá al menos 8 caracteres y hasta 72 bytes.":
            "No se pudo conectar con el registro. Tu borrador sigue guardado. Volvé a intentar.");
          return;
        }
        sessionStorage.removeItem("aplica-ref");
      }
      const response=await supabase.auth.signInWithPassword({email:address,password});
      if (response.error || !response.data.session) {
        if(signup){setMessage("Cuenta creada. Ingresá con tu contraseña para recuperar tu búsqueda.");return}
        throw response.error;
      }
      const draft=signup && reviewedDraft();
      if(draft && draft.profile.email.trim().toLowerCase()===address && draft.profile.firstName.trim()===name.trim()){
        try {
          const saved=await saveOnboarding({...draft.profile,firstName:name.trim(),email:address},
            {...draft.selected,roles:[draft.searchPreferences.role.trim()]},draft.searchPreferences,draft.consents[2]===true);
          if(!saved.requiresLogin){
            localStorage.removeItem("aplica-profile-draft-v1");
            completeOnboarding();
            await navigate({to:"/upgrade",replace:true});
            return;
          }
        } catch { /* Reopen the reviewed draft so saving can be retried. */ }
      }
      await router.invalidate();
      await navigate({ to: signup || window.localStorage.getItem("aplica-profile-draft-v1") ? "/onboarding" : "/jobs" });
    } catch (error) { setMessage(error instanceof Error && /quota|restricted|402|payment required/i.test(error.message) ? "El registro está temporalmente en pausa. Tu borrador sigue en este navegador." : error instanceof Error ? error.message : "No pudimos ingresar. Intentá nuevamente."); }
    finally { setPending(false); }
  };
  return <main className="account-page min-h-screen">
    <header className="px-6 py-5"><Wordmark compact /></header>
    <section className="account-form">
      <p className="mb-3 text-sm font-medium text-primary">{signup ? "Creá tu cuenta" : "Bienvenido de vuelta"}</p>
      <h1 className="text-3xl font-medium tracking-normal">{signup ? "Guardá tu búsqueda" : "Ingresá a Aplica"}</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{signup ? "Elegí una contraseña. Entrás al instante y podés ver los planes antes de enviar tu CV." : "Consultá tus vacantes, postulaciones y respuestas pendientes."}</p>
      <form className="mt-8 space-y-4" onSubmit={(event) => void submit(event)}>
        {signup && <label className="block text-sm font-medium">Nombre<Input className="mt-2" placeholder="Tu nombre" autoComplete="given-name" value={name} onChange={(event) => setName(event.target.value)} required /></label>}
        <label className="block text-sm font-medium">Email<Input className="mt-2" type="email" placeholder="vos@email.com" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
        <label className="block text-sm font-medium">Contraseña<Input className="mt-2" type="password" placeholder="••••••••" autoComplete={signup ? "new-password" : "current-password"} minLength={signup ? 8 : 1} value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
        {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
        <Button type="submit" disabled={pending} className="mt-2 w-full" size="lg">{pending ? "Conectando…" : signup ? "Crear cuenta y seguir" : "Ingresar"}<ArrowRight /></Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">{signup ? "¿Ya tenés cuenta?" : "¿Todavía no tenés cuenta?"} <Link className="font-medium text-foreground hover:text-primary" to={signup ? "/login" : "/signup"}>{signup ? "Ingresar" : "Crear cuenta"}</Link></p>
      <p className="mt-8 text-center text-xs leading-5 text-muted-foreground">Tus datos solo se envían a empresas con tu autorización.</p>
    </section>
  </main>;
}

