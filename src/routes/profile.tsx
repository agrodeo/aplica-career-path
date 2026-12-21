import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageShell, SiteHeader } from "@/components/aplica";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAplica } from "@/lib/aplica-store";
export const Route = createFileRoute("/profile")({ssr:false,beforeLoad:async()=>{
 const {data}=await supabase.auth.getUser();
 if(!data.user)throw redirect({to:"/login"});
 return {user:data.user};
},component:Profile});
function Profile() {
  const { setOnboardingStep } = useAplica();
  const {user}=Route.useRouteContext();
  const query = useQuery({ queryKey: ["career-profile",user.id], queryFn: async () => {
    const auth = await supabase.auth.getUser();
    if (auth.error || !auth.data.user) throw new Error("Ingresá para consultar tu perfil.");
    const id = auth.data.user.id;
    const responses = await Promise.all([
      supabase.from("profiles").select("first_name,last_name,email,current_title,city,country").eq("user_id", id).maybeSingle(),
      supabase.from("experiences").select("id", { count: "exact", head: true }).eq("user_id", id),
      supabase.from("educations").select("id", { count: "exact", head: true }).eq("user_id", id),
      supabase.from("skills").select("name").eq("user_id", id),
    ]);
    for (const response of responses) if (response.error) throw new Error(response.error.message);
    return { profile: responses[0].data, experience: responses[1].count, education: responses[2].count, skills: responses[3].data };
  } });
  const profile = query.data?.profile;
  return <div className="min-h-screen"><SiteHeader /><PageShell className="max-w-[900px]">
    <h1 className="page-head">Mi perfil</h1>
    <p className="mt-3 text-sm text-muted-foreground">Estos datos se usan para adaptar tu CV y completar formularios.</p>
    {query.isPending?<p role="status" className="mt-6">Cargando tu información…</p>:query.error?<p role="alert">{query.error.message}</p>:profile?
     <section className="my-7 rounded-2xl border p-6 sm:p-8">
       <h2 className="text-2xl font-semibold">{[profile.first_name,profile.last_name].filter(Boolean).join(" ")}</h2>
       <p className="mt-1 break-words text-sm text-muted-foreground">{[profile.current_title,profile.city,profile.country].filter(Boolean).join(" · ")}</p>
       <p className="mt-2 break-all text-sm">{profile.email}</p>
       <div className="my-6 flex flex-wrap gap-4 border-y py-5 text-sm"><strong>{query.data?.experience??0} experiencias</strong><strong>{query.data?.education??0} estudios</strong></div>
       <h3 className="font-medium">Habilidades</h3>
       <div className="mt-3 flex flex-wrap gap-2">{query.data?.skills?.length?query.data.skills.map((skill,i)=><span className="rounded-lg bg-primary-soft px-3 py-2 text-sm text-primary" key={i}>{skill.name}</span>):"Sin habilidades guardadas"}</div>
     </section>:<p className="my-6">Completá tu perfil para preparar postulaciones.</p>}
    <div className="flex flex-wrap gap-3">
     <Button asChild><Link to="/onboarding" onClick={()=>setOnboardingStep(1)}>{profile?"Editar búsqueda y CV":"Completar perfil"}</Link></Button>
     <Button variant="outline" asChild><Link to="/applications">Mis postulaciones</Link></Button>
     <Button variant="ghost" asChild><Link to="/upgrade">Plan e invitaciones</Link></Button>
    </div>
  </PageShell></div>;
}
