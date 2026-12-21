import {createFileRoute,Link} from "@tanstack/react-router";
import {useEffect,useState} from "react";
import {ArrowRight,ArrowDown} from "lucide-react";
import {CompanyStrip} from "@/components/company-strip";
import {Board,useBoard,verified,usePaused,PauseNotice} from "@/components/jobs-preview";
import {Wordmark} from "@/components/aplica";
import {ProductDemo} from "@/components/product-demo";
import {supabase} from "@/integrations/supabase/client";

export const Route=createFileRoute("/")({
 head:()=>({meta:[{title:"Aplica · Buscar trabajo no debería ser otro trabajo"},{name:"description",content:"Buscá vacantes en LATAM, adaptá tu CV y seguí cada postulación desde un solo lugar."}]}),
 component:Index
});
function Index(){
 const paused=usePaused();
 const board=useBoard();
 const [showBoard,setShowBoard]=useState(false);
 const [company,setCompany]=useState("");
 const companies=new Set(board?.jobs.filter(verified).map(j=>j.company.toLowerCase()));
 useEffect(()=>{
  const sync=()=>setShowBoard(location.hash==="#vacantes");
  sync();
  window.addEventListener("hashchange",sync);
  return ()=>window.removeEventListener("hashchange",sync);
 },[]);
 useEffect(()=>{
  if(showBoard)document.getElementById("vacantes")?.scrollIntoView();
 },[showBoard,company]);
 const openBoard=(name:string)=>{setCompany(name);setShowBoard(true)};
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
    <a href="#vacantes" onClick={()=>openBoard("")}>Vacantes</a>
    <Link className="rounded-lg border bg-white px-4 py-2 font-medium" to={signedIn?"/applications":"/login"}>{signedIn?"Mi panel":"Ingresar"}</Link>
  </nav></header>
  <main><div className="front-grid">
   <div className="front-copy">
    <h1>Buscar trabajo<br/>no debería ser<br/><span>otro trabajo.</span></h1>
    <p>Subí tu CV una vez. Aplica encuentra vacantes para vos, adapta tu CV a cada puesto y, si lo autorizás, se postula por vos.</p>
    <div className="mt-7 flex flex-wrap items-center gap-5">
     <Link className="home-primary inline-flex items-center gap-4 rounded-xl px-6 py-4 font-semibold" to={signedIn?"/jobs":"/onboarding"}>{signedIn?"Ver mis vacantes":"Probar con mi CV"}<ArrowRight size={19}/></Link>
     <a className="inline-flex items-center gap-1 text-sm font-medium" href="#vacantes" onClick={()=>openBoard("")}>Ver vacantes <ArrowDown size={16}/></a>
    </div>
    <small className="mt-4 block text-sm text-muted-foreground">Vista previa gratis. Para enviar necesitás un plan.</small>
   </div>
   <section className="paper-stage" aria-label="Cómo funciona Aplica">
    <div className="paper-panel">
     <small className="absolute inset-x-0 top-3 z-10 text-center text-xs text-muted-foreground">Ejemplo ilustrativo</small>
     <ProductDemo/>
    </div>
   </section>
  </div>
  <CompanyStrip companies={companies} select={openBoard}/>
  {showBoard&&<Board key={company} board={board} company={company}/>}
  <section className="steps-band" id="como-funciona" aria-label="Cómo funciona">
   <div><strong>01</strong><h2>Definí tu búsqueda</h2><p>Elegí el puesto, la ubicación y la modalidad. Subí tu CV o completá el perfil a mano.</p></div>
   <div><strong>02</strong><h2>Revisá tu CV</h2><p>Destacamos la experiencia y las habilidades que pide cada aviso. Vos confirmás los datos que falten.</p></div>
   <div><strong>03</strong><h2>Seguí cada envío</h2><p>Consultá el estado, abrí el CV utilizado y revisá qué empresa confirmó la recepción.</p></div>
  </section>
  <section className="plan-band"><h2>Dos formas de enviar tu CV</h2>
   <p>Pase de 7 días con 25 envíos por ARS 14.900 en un solo pago. También podés suscribirte por ARS 39.900 al mes con 100 envíos y renovación automática hasta que canceles. O 5 envíos por semana cuando 5 personas se registren con tu enlace y confirmen su correo.</p>
   <Link to={signedIn?"/upgrade":"/onboarding"}>{signedIn?"Ver mi plan":"Empezar gratis"} →</Link>
  </section></main>
  <footer className="front-nav"><Wordmark compact/><Link className="text-sm" to={signedIn?"/applications":"/login"}>Mis postulaciones</Link></footer>
 </div>
}
