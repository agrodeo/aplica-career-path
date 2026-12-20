import {createFileRoute} from "@tanstack/react-router";
import {OnboardingShell} from "@/components/onboarding-shell";
import {ProductDemo} from "@/components/product-demo";
import {Board,usePaused,PauseNotice} from "@/components/jobs-preview";
import {useEffect} from "react";
export const Route=createFileRoute("/")({head:()=>({meta:[{title:"Aplica · Tu CV para cada vacante"},{name:"description",content:"Buscá trabajo en LATAM y adaptá tu CV a cada oferta. Elegí dónde postularte."}]}),component:Index});
function Index(){const paused=usePaused();
 useEffect(()=>{const ref=new URLSearchParams(location.search).get("ref");if(ref&&/^[0-9a-f-]{36}$/.test(ref))sessionStorage.setItem("aplica-ref",ref)},[]);
 return <div className="home-continuum">{paused&&<PauseNotice/>}<OnboardingShell className="onboarding-sheet-demo">
 <div className="relative h-full"><small className="absolute top-4 right-5 z-10 text-muted-foreground">Ejemplo ilustrativo</small><ProductDemo/></div>
 </OnboardingShell><Board/></div>
}
