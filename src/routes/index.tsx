import {createFileRoute,Link} from "@tanstack/react-router";
import {useEffect,useState} from "react";
import {ArrowRight,ArrowDown,FileText,Check,ChevronRight} from "lucide-react";
import {Board,usePaused,PauseNotice} from "@/components/jobs-preview";
import {Wordmark} from "@/components/aplica";
import {Status} from "@/components/activity";
import {supabase} from "@/integrations/supabase/client";

export const Route=createFileRoute("/")({
 head:()=>({meta:[{title:"Aplica · Tu CV para cada vacante"},{name:"description",content:"Buscá vacantes en LATAM, adaptá tu CV y seguí cada postulación desde un solo lugar."}]}),
 component:Index
});
const example=[
 {title:"Analista de marketing",company:"Sur Estudio",status:"verified",description:"La empresa confirmó la recepción de tu postulación.",file:"CV · Marketing.pdf"},
 {title:"Analista de datos",company:"Lago",status:"resume_generating",description:"Aplica está destacando tus conocimientos de SQL y Excel.",file:""},
 {title:"Asistente comercial",company:"Oficina Norte",status:"unsupported",description:"Falta que confirmes tu disponibilidad para viajar.",file:""}
];
function Example(){
 const [index,choose]=useState(0);
 const item=example[index];
 return <section aria-label="Ejemplo interactivo de postulaciones" className="paper-stage">
  <div className="paper-panel">
   <div className="flex items-center justify-between gap-2 border-b pb-4"><strong>Mis postulaciones</strong><span className="text-xs font-medium text-muted-foreground">Ejemplo interactivo</span></div>
   {example.map((row,i)=><button type="button" key={row.title} aria-pressed={i===index} className="sample-row" onClick={()=>choose(i)}>
    <span className="min-w-0"><strong className="block">{row.title}</strong><small>{row.company}</small></span>
    <Status status={row.status}/><ChevronRight aria-hidden size={16}/>
   </button>)}
   <div className="sample-note" aria-live="polite"><p>{item.description}</p>
    {item.file&&<div className="mt-3 flex items-center gap-2 text-xs font-medium"><FileText size={16}/>{item.file}<Check size={15}/></div>}
   </div>
  </div>
 </section>
}
function Index(){
 const paused=usePaused();
 const [signedIn,setSignedIn]=useState(false);
 useEffect(()=>{
  const ref=new URLSearchParams(location.search).get("ref");
  if(ref&&/^[0-9a-f-]{36}$/.test(ref))sessionStorage.setItem("aplica-ref",ref);
  const {data}=supabase.auth.onAuthStateChange((_event,session)=>setSignedIn(!!session));
  return ()=>data.subscription.unsubscribe();
 },[]);
 return <div className="front-page">
  {paused&&<PauseNotice/>}
  <header className="front-nav"><Wordmark/><nav className="flex items-center gap-4 text-sm sm:gap-7">
    <a className="hidden sm:inline" href="#como-funciona">Cómo funciona</a>
    <a href="#vacantes">Vacantes</a>
    <Link className="rounded-lg border bg-white px-4 py-2 font-medium" to={signedIn?"/applications":"/login"}>{signedIn?"Mi panel":"Ingresar"}</Link>
  </nav></header>
  <main><div className="front-grid">
   <div className="front-copy">
    <h1>Un CV para<br/>cada vacante.<br/><span>Todo en un lugar.</span></h1>
    <p>Aplica busca puestos que encajan con vos y adapta tu CV a cada aviso. Elegí dónde postularte o activá el envío automático.</p>
    <div className="mt-7 flex flex-wrap items-center gap-5">
     <Link className="home-primary inline-flex items-center gap-4 rounded-xl px-6 py-4 font-semibold" to={signedIn?"/jobs":"/onboarding"}>{signedIn?"Ver mis vacantes":"Probar con mi CV"}<ArrowRight size={19}/></Link>
     <a className="inline-flex items-center gap-1 text-sm font-medium" href="#vacantes">Ver vacantes <ArrowDown size={16}/></a>
    </div>
    <small className="mt-4 block text-sm text-muted-foreground">Vista previa gratis. Para enviar necesitás un plan.</small>
   </div>
   <Example/>
  </div>
  <section className="steps-band" id="como-funciona" aria-label="Cómo funciona">
   <div><strong>01</strong><h2>Definí tu búsqueda</h2><p>Elegí el puesto, la ubicación y la modalidad. Subí tu CV o completá el perfil a mano.</p></div>
   <div><strong>02</strong><h2>Revisá tu CV</h2><p>Destacamos la experiencia y las habilidades que pide cada aviso. Vos confirmás los datos que falten.</p></div>
   <div><strong>03</strong><h2>Seguí cada envío</h2><p>Consultá el estado, abrí el CV utilizado y revisá qué empresa confirmó la recepción.</p></div>
  </section>
  <Board/>
  <section className="plan-band"><h2>Dos formas de enviar tu CV</h2>
   <p>Pase de 7 días por ARS 14.900 con hasta 25 envíos, sujeto a disponibilidad de cobro. O 5 envíos por semana cuando 5 personas se registren con tu enlace y confirmen su correo.</p>
   <Link to={signedIn?"/upgrade":"/onboarding"}>{signedIn?"Ver mi plan":"Empezar gratis"} →</Link>
  </section></main>
  <footer className="front-nav"><Wordmark compact/><Link className="text-sm" to={signedIn?"/applications":"/login"}>Mis postulaciones</Link></footer>
 </div>
}
