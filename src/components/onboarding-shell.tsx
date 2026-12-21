import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Wordmark } from "./aplica";
import { cn } from "@/lib/utils";

export function OnboardingShell({ children, trust = false, flow = false, className }: { children: ReactNode; trust?: boolean; flow?: boolean; className?: string }) {
  return (
    <div className="onboarding-scene min-h-[100svh] overflow-hidden">
      <header className="onboarding-nav">
        <Wordmark compact />
        <nav className="flex items-center gap-5 sm:gap-7" aria-label="Principal">
          {!flow && <a className="hidden text-sm text-foreground/75 transition-colors hover:text-foreground sm:block" href="#vacantes">Ver vacantes</a>}
          {flow&&<Link className="text-sm text-muted-foreground" to="/applications">Mi panel</Link>}
          {!flow&&<Link className="text-sm text-foreground/75 transition-colors hover:text-foreground" to="/login">Ingresar</Link>}
          {!flow && (
            <Button asChild variant="outline" size="sm" className="h-9 rounded-[10px] bg-background px-4 font-medium shadow-none">
              <Link to="/onboarding">Empezar <ArrowRight className="h-3.5 w-3.5" /></Link>
            </Button>
          )}
        </nav>
      </header>

      {flow ? (
        <main className="onboarding-grid onboarding-grid-flow">
          <section className={cn("onboarding-sheet", className)}>{children}</section>
        </main>
      ) : (
        <main id="experiencia" className="onboarding-grid">
          <section className="onboarding-promise">
            <h1>Tu CV, adaptado<br />a cada <span>vacante.</span></h1>
            <p>Elegí el puesto, revisá cómo queda tu experiencia y autorizá solo las postulaciones que quieras enviar.</p>
            <Button asChild size="lg" className="home-primary mt-8 h-[66px] w-[330px] rounded-[12px] text-[19px] font-semibold">
              <Link to="/onboarding">Probar con mi CV <ArrowRight /></Link>
            </Button>
            <small>Vista previa gratis · pase de 7 días, suscripción mensual o 5 envíos por semana con 5 invitados confirmados.</small>
          </section>

          <section className={cn("onboarding-sheet", className)}>{children}</section>
        </main>
      )}

      {trust && <footer className="onboarding-trust" aria-label="Compromisos de Aplica">
        <span>Tu información sigue siendo tuya.</span>
        <span>CV adaptados sin inventar experiencia.</span>
        <span>Cancelá cuando quieras.</span>
      </footer>}
    </div>
  );
}
