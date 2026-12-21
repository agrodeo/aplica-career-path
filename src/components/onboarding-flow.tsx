import { useEffect, useRef, useState, type DragEvent, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, FileText, Plus, Search, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Choice } from "./aplica";
import { OnboardingShell } from "./onboarding-shell";
import { industries, skills } from "@/lib/aplica-data";
import { useAplica } from "@/lib/aplica-store";
import { cn } from "@/lib/utils";
import { saveOnboarding, loadOnboarding } from "@/lib/onboarding.supabase";
import {Preview,usePaused,PauseNotice,selectedPost} from "./jobs-preview";
import { profileDate } from "@/lib/onboarding.supabase";
import { supabase } from "@/integrations/supabase/client";
const titles=["¿Qué puesto buscás?","Subí tu CV","¿Qué hiciste en tu último puesto?","¿Qué habilidades querés destacar?","¿Qué estudiaste?","¿En qué idioma podés trabajar?","¿Qué ofertas te interesan?","Vacantes para tu perfil","¿Dónde te pueden contactar?","Revisá tu búsqueda"];
const TOTAL=titles.length;
type Answers = Record<string, string[]>;

type Profile = {
  firstName: string; lastName: string; email: string; phone: string; country: string; city: string;
  company: string; role: string; start: string; end: string; description: string; achievements: string;
  institution: string; degree: string; area: string; studyDates: string; language: string; level: string;
};

const emptyProfile: Profile = {
  firstName: "", lastName: "", email: "", phone: "", country: "", city: "",
  company: "", role: "", start: "", end: "", description: "", achievements: "",
  institution: "", degree: "", area: "", studyDates: "", language: "", level: "",
};


export function OnboardingFlow() {
  const navigate = useNavigate();
  const { onboardingStep, setOnboardingStep, completeOnboarding, name, setName, searchPreferences, setSearchPreferences } = useAplica();
  const step = Math.min(TOTAL, Math.max(1, onboardingStep));
  const [selected, setSelected] = useState<Answers>({
    skills: [], roles: searchPreferences.role ? [searchPreferences.role] : [],
    mode: [searchPreferences.mode || "Remoto"], employment: ["Full-time"], seniority: [],
    industry: [], size: [], avoid: [], dealbreakers: [],
  });
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const paused=usePaused();
  const [cvParsed, setCvParsed] = useState(false);
  const [uploadedName, setUploadedName] = useState("");
  const [reading, setReading] = useState(false);
  const [consents, setConsents] = useState([false, false, false]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const toggle = (group: string, value: string) => setSelected((current) => ({
    ...current,
    [group]: current[group]?.includes(value) ? current[group].filter((item) => item !== value) : [...(current[group] ?? []), value],
  }));
  const next = () => {
    if(step===1&&!searchPreferences.location.trim()){setError("Indicá una ciudad, un país o una región.");return}
    if(step===1&&!selected.mode?.length){setError("Elegí al menos una modalidad de trabajo.");return}
    if(step===1&&!searchPreferences.role.trim()){setError("Escribí un puesto o área para personalizar tu CV.");return}
    if(step===3){
      try {profileDate(profile.start);profileDate(profile.end)} catch {setError("Usá AAAA-MM o AAAA-MM-DD en las fechas. Si solo sabés el año dejá el campo vacío.");return}
      if(Boolean(profile.company.trim())!==Boolean(profile.role.trim())){setError("Completá empresa y puesto, o dejá ambos vacíos si buscás tu primer empleo.");return}
    }
    if(step===6&&Boolean(profile.language)!==Boolean(profile.level)){setError("Elegí el idioma y tu nivel o dejá las dos opciones vacías.");return}
    if(step===7&&!selected.employment?.length){setError("Elegí al menos un tipo de trabajo.");return}
    if(step===9&&(!name.trim()||!profile.lastName.trim()||!/^\S+@\S+\.\S+$/.test(profile.email.trim()))){setError("Completá nombre, apellido y un email válido.");return}
    setError(null);setOnboardingStep(Math.min(TOTAL,step+1));
  };
  useEffect(()=>{window.scrollTo(0,0)},[step]);
  useEffect(()=>{
    try{const item=JSON.parse(sessionStorage.getItem("aplica-post")||"null")
      if(item?.title&&sessionStorage.getItem("aplica-new-post")){setSearchPreferences({...searchPreferences,role:item.title});setOnboardingStep(1);sessionStorage.removeItem("aplica-new-post")}
    }catch{}
  },[]);
  const back = () => {setError(null);setOnboardingStep(Math.max(1,step-1))};
  const saveDraft = () => window.localStorage.setItem("aplica-profile-draft-v1", JSON.stringify({ version:2, profile:{...profile,firstName:name}, selected, consents,step,searchPreferences }));
  const finish = async () => {
    if (saving) return;
    if(!name.trim()||!profile.lastName.trim()||!/^\S+@\S+\.\S+$/.test(profile.email.trim())){setError("Completá tu nombre, apellido y un email válido.");return}
    setSaving(true); setError(null);
    try {
      saveDraft();
      const result = await saveOnboarding({ ...profile, firstName: name.trim(), city: profile.city }, {...selected,roles:[searchPreferences.role.trim()],mode:selected.mode?.length?selected.mode:[searchPreferences.mode]}, searchPreferences, consents[2] === true);
      if (result.requiresLogin) { await navigate({ to: "/signup" }); return; }
      window.localStorage.removeItem("aplica-profile-draft-v1");
      completeOnboarding();
      const {data}=await supabase.rpc("aplica_access" as never);
      await navigate({to:(data as {plan?:string}|null)?.plan?"/jobs":"/upgrade"});
    } catch (failure) { setError(failure instanceof Error ? failure.message : "No pudimos guardar el perfil."); }
    finally { setSaving(false); }
  };

  const updateProfile = (key: keyof Profile, value: string) => setProfile((current) => ({ ...current, [key]: value }));

  const acceptFile = (file?: File, pasted?: string) => {
    if ((!file && !pasted) || reading) return;
    if(file&&(!/\.(pdf|docx)$/i.test(file.name)||file.size>10000000)){setError("Elegí un PDF o DOCX de hasta 10 MB.");return}
    setError(null);setUploadedName(file?.name??"Texto del CV");
    setReading(true);
    void (async () => {
      let fields: Partial<Profile> = {};
      let foundSkills: string[] = [];
      try {
        const { parseCvFile,parseCvText } = await import("@/lib/cv-parse");
        const result = pasted ? parseCvText(pasted) : await parseCvFile(file!);
        fields = result.fields as Partial<Profile>;
        foundSkills = result.skills;
      } catch {
        fields = {};
      }
      if(!Object.values(fields).some(Boolean)&&!foundSkills.length){
        setReading(false);setUploadedName("");if(inputRef.current)inputRef.current.value="";
        setError("No pudimos leer el archivo. Pegá el texto del CV, probá otro archivo o completá a mano.");return;
      }
      for(const key of ["start","end"] as const){
        const raw=fields[key]?.trim();if(!raw)continue;
        const match=raw.match(/^(\d{1,2})\/(\d{4})$/)
        if(match)fields[key]=match[2]+"-"+match[1].padStart(2,"0");
        try{profileDate(fields[key]||"")}catch{fields[key]=""; setError("Revisá las fechas del CV. Las que no pudimos interpretar quedaron vacías.")}
      }
      const merged: Profile = { ...emptyProfile, ...fields };
      setReading(false);
      setProfile(merged);
      setCvParsed(Object.values(fields).some((value) => typeof value === "string" && value.trim().length > 0));
      setName(merged.firstName);
      
      setSelected((current) => ({ ...current, skills: foundSkills }));
      setOnboardingStep(3);
    })();
  };
  const skipCv = () => {
    setProfile(emptyProfile);
    setCvParsed(false);
    setUploadedName("");
    setOnboardingStep(3);
  };
  const dropFile = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    acceptFile(event.dataTransfer.files[0]);
  };

  useEffect(() => {
    let active = true;
    try {
      const raw = window.localStorage.getItem("aplica-profile-draft-v1");
      if (raw) {
        const draft = JSON.parse(raw);
        if (draft.profile){setProfile({...emptyProfile,...draft.profile});setName(draft.profile.firstName||"")}
        if(draft.step&&!sessionStorage.getItem("aplica-new-post"))setOnboardingStep(Math.min(TOTAL,draft.version===2?draft.step:draft.step===5?9:draft.step===4?8:draft.step));
        if (draft.searchPreferences&&!selectedPost()) setSearchPreferences(draft.searchPreferences);
        if (draft.selected) setSelected(draft.selected);
        if (Array.isArray(draft.consents)) setConsents(draft.consents);
        return;
      }
    } catch { /* Keep an invalid local draft from blocking a new profile. */ }
    void supabase.auth.getSession().then(({data})=>data.session?loadOnboarding():null).then((saved) => {
      if (!active || !saved) return;
      setProfile(saved.profile); setName(saved.profile.firstName);
      const pref = saved.preferences;
      if (pref && !selectedPost()) setSearchPreferences({ role: pref.target_roles[0] ?? "", location: pref.target_locations[0] ?? "", mode: pref.remote_allowed ? "Remoto" : pref.hybrid_allowed ? "Híbrido" : "Presencial" });
      const mode=[pref?.remote_allowed&&"Remoto",pref?.hybrid_allowed&&"Híbrido",pref?.onsite_allowed&&"Presencial"].filter(Boolean) as string[];
      const normalized=(s:string)=>s.toLowerCase().replace(/[ _-]/g,"");
      const restored=(choices:string[],savedValues:string[]|null|undefined)=>choices.filter(choice=>savedValues?.some(v=>normalized(choice==="Contractor"?"contract":choice)===normalized(v)));
      setSelected(current=>({...current,skills:saved.skills,roles:pref?.target_roles??[],mode:mode.length?mode:current.mode,
        employment:pref?restored(["Full-time","Part-time","Contractor","Freelance"],pref.employment_types):current.employment,
        seniority:restored(["Entry level","Junior","Semi Senior","Senior","Lead","Manager","Director"],pref?.seniority_levels)}));
    }).catch((failure) => { if (active) setError(failure instanceof Error ? failure.message : "No pudimos cargar el perfil."); });
    return () => { active = false; };
  }, [setName, setSearchPreferences]);

  const part=(n:number)=>renderStep(n,{selected,toggle,name,setName,searchPreferences,setSearchPreferences,reading,uploadedName,inputRef,acceptFile,dropFile,consents,setConsents,profile,updateProfile,cvParsed,skipCv});
  return (
    <OnboardingShell flow className="onboarding-sheet-flow job-start">
        <div className="sheet-progress">
          <span>Paso {step} de {TOTAL} · {["Búsqueda","CV","Experiencia","Habilidades","Estudios","Idioma","Preferencias","Vista previa","Contacto","Resumen"][step-1]}</span>
          <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-muted-foreground" onClick={() => { saveDraft(); void navigate({ to: "/" }); }}>Guardar y salir</Button>
        </div>
        <div className="sheet-progress-track"><span style={{ width: `${(step / TOTAL) * 100}%` }} /></div>

        <div key={step} className="sheet-step">
          <h2>{step===TOTAL&&paused?"Postulate en la web de la empresa":titles[step - 1]}</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{[
            "Usamos estos datos para filtrar las vacantes. Escribí el puesto como aparece en los avisos.",
            "Leemos tu experiencia y tus estudios. En el próximo paso podés corregir los datos.",
             "Sumá un resultado que puedas explicar en una entrevista. Si buscás tu primer empleo, podés seguir sin completar este paso.",
            "Elegí herramientas y conocimientos que hayas usado. Aplica puede destacarlos cuando el aviso los pide.",
            "Incluí una carrera en curso o un título que aporte a tu búsqueda. Podés dejarlo en blanco.",
            "Si el puesto pide otro idioma, indicá cuál manejás y con qué nivel. Es opcional.",
            "Marcá todos los tipos de contrato que aceptarías. Si dejás el nivel en blanco, tu búsqueda queda abierta a cualquier nivel.",
            "Elegí un aviso y mirá cómo queda tu CV. Todavía no enviamos nada.",
            "Las empresas van a responder a este email. Solo necesitamos tu nombre, apellido y correo para continuar.",
            "Guardá el perfil gratis. Antes de enviar vas a poder elegir un pase, suscribirte o desbloquear envíos con invitaciones."
          ][step-1]}</p>
          <div className="sheet-step-body">
            {step===1&&part(1)}
            {step===2&&<>{part(2)}<details><summary className="cursor-pointer text-sm font-medium text-primary">Pegar el texto de mi CV</summary>
 <Textarea className="mt-3" placeholder="Pegá tu experiencia y habilidades" maxLength={50000} rows={5} id="paste-cv"/>
 <Button type="button" variant="outline" disabled={reading} onClick={()=>{
 const value=(document.getElementById("paste-cv") as HTMLTextAreaElement).value.trim();
 if(value)acceptFile(undefined,value);else setError("Pegá el contenido del CV para continuar.");
 }}>Leer texto</Button></details><p className="text-xs text-muted-foreground">La lectura se hace en tu dispositivo. Revisá los datos que se completan antes de guardar.</p></>}
            {step===3&&part(4)}
            {step===4&&part(6)}
            {step===5&&part(5)}
            {step===6&&part(7)}
            {step===7&&<>{part(9)}<SectionLabel>Nivel del puesto</SectionLabel>{part(12)}</>}
            {step===8&&<Preview place={searchPreferences.location} modes={selected.mode??[]} role={searchPreferences.role} skills={selected.skills??[]} experience={[profile.achievements,profile.description].join("\n")}/>}
            {step===9&&part(3)}
            {step===TOTAL&&paused&&<PauseNotice/>}
            {step===TOTAL&&!paused&&<>
              <div className="mb-5 space-y-2 rounded-2xl border bg-white p-5 text-sm break-words">
                <strong className="block text-lg">{searchPreferences.role}</strong>
                <p>{[searchPreferences.location,...(selected.mode??[])].join(" · ")}</p>
                <p>{[...(selected.employment??[]),...(selected.seniority??[])].join(" · ")}</p>
                {!!selected.skills?.length&&<p>{selected.skills.slice(0,6).join(" · ")}</p>}
                <p className="border-t pt-3">{name} {profile.lastName} · {profile.email}</p>
                <button type="button" className="font-medium text-primary" onClick={()=>setOnboardingStep(7)}>Editar preferencias</button>
              </div>
              {part(14)}
            </>}
          </div>
        </div>

        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className="sheet-actions">
          <Button type="button" variant="ghost" onClick={back} disabled={step === 1}><ArrowLeft /> Atrás</Button>
          <Button type="button" className="home-primary min-w-36" onClick={step === TOTAL && paused ? ()=>location.assign(selectedPost()?.applicationUrl||import.meta.env.BASE_URL+"#vacantes") : step === TOTAL ? () => void finish() : next} disabled={reading || saving || (step === TOTAL && !paused && !consents.slice(0,2).every(Boolean))}>
            {saving ? "Guardando…" : step===TOTAL&&paused?(selectedPost()?"Abrir formulario":"Ver vacantes"):step===TOTAL?"Guardar y seguir":step===7?"Ver mi CV":step===8?"Usar este perfil":step===9?"Ver resumen":step===2?"Completar a mano":"Continuar"} <ArrowRight />
          </Button>
        </div>
    </OnboardingShell>
  );
}

type StepProps = {
  selected: Answers; toggle: (group: string, value: string) => void; name: string; setName: (value: string) => void;
  searchPreferences: { role: string; location: string; mode: string }; setSearchPreferences: (value: { role: string; location: string; mode: string }) => void;
  reading: boolean; uploadedName: string; inputRef: React.RefObject<HTMLInputElement | null>; acceptFile: (file?: File) => void;
  dropFile: (event: DragEvent<HTMLDivElement>) => void; consents: boolean[]; setConsents: (value: boolean[]) => void;
  profile: Profile; updateProfile: (key: keyof Profile, value: string) => void; cvParsed: boolean; skipCv: () => void;
};

function CvNote({ show }: { show: boolean }) {
  if (!show) return null;
  return <p className="sheet-help mb-4 flex items-center gap-2 text-primary"><Check className="size-4" /> Completado automáticamente desde tu CV. Revisalo y editá lo que haga falta.</p>;
}

function renderStep(step: number, p: StepProps): ReactNode {
  const chips = (group: string, values: string[]) => <div className="sheet-chips">{values.map((value) => <Button type="button" variant="outline" key={value} onClick={() => p.toggle(group, value)} className={cn("sheet-chip", p.selected[group]?.includes(value) && "sheet-chip-selected")}>{value}</Button>)}</div>;
  const updateSearch = (key: "role" | "location" | "mode", value: string) => p.setSearchPreferences({ ...p.searchPreferences, [key]: value });
  switch (step) {
    case 1: return <div className="space-y-5"><Field label="Puesto o área"><Input value={p.searchPreferences.role} onChange={(event) => updateSearch("role", event.target.value)} placeholder="Enfermería, ventas, ingeniería, administración…" /></Field><Field label="Ubicación"><Input value={p.searchPreferences.location} onChange={(event) => updateSearch("location", event.target.value)} placeholder="Buenos Aires" /></Field><Field label="Modalidad">{chips("mode", ["Remoto", "Híbrido", "Presencial"])}</Field></div>;
    case 2: return <><p className="sheet-copy">Subí tu CV y completamos gran parte del perfil por vos.</p><input ref={p.inputRef} className="hidden" type="file" accept=".pdf,.docx" onChange={(event) => p.acceptFile(event.target.files?.[0])} /><div className="sheet-upload" role="button" tabIndex={0} onClick={() => p.inputRef.current?.click()} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") p.inputRef.current?.click(); }} onDragOver={(event) => event.preventDefault()} onDrop={p.dropFile}>{p.reading ? <><span className="sheet-upload-icon animate-pulse-soft"><FileText /></span><strong>Leyendo tu experiencia…</strong><span>{p.uploadedName}</span></> : p.uploadedName ? <><span className="sheet-upload-icon"><Check /></span><strong>{p.uploadedName}</strong><span>Completamos tu perfil con estos datos</span></> : <><span className="sheet-upload-icon"><Upload /></span><strong>Subí tu CV</strong><span>PDF o DOCX · arrastrá o elegí un archivo</span></>}</div></>;
    case 3: return <><CvNote show={p.cvParsed} /><div className="sheet-field-grid"><Field label="Nombre"><Input value={p.name} placeholder="Sofía" onChange={(event) => p.setName(event.target.value)} /></Field><Field label="Apellido"><Input value={p.profile.lastName} placeholder="Fernández" onChange={(event) => p.updateProfile("lastName", event.target.value)} /></Field><Field label="Email"><Input type="email" value={p.profile.email} placeholder="tu@email.com" onChange={(event) => p.updateProfile("email", event.target.value)} /></Field><Field label="WhatsApp"><Input value={p.profile.phone} placeholder="+54 9 11 ..." onChange={(event) => p.updateProfile("phone", event.target.value)} /></Field><Field label="País"><Input value={p.profile.country} placeholder="País" onChange={(event) => p.updateProfile("country", event.target.value)} /></Field><Field label="Ciudad"><Input value={p.profile.city} placeholder="Buenos Aires" onChange={(event) => p.updateProfile("city", event.target.value)} /></Field></div></>;
    case 4: return <><p className="sheet-copy">{p.cvParsed ? "Confirmá que los datos extraídos de tu CV sean correctos. Podés editar todo." : "Contanos tu experiencia más reciente."}</p><CvNote show={p.cvParsed} /><div className="sheet-experience"><div className="sheet-field-grid"><Field label="Empresa"><Input value={p.profile.company} placeholder="Empresa" onChange={(event) => p.updateProfile("company", event.target.value)} /></Field><Field label="Puesto"><Input value={p.profile.role} placeholder="Puesto" onChange={(event) => p.updateProfile("role", event.target.value)} /></Field><Field label="Fecha de inicio"><Input value={p.profile.start} placeholder="2023-03-01" onChange={(event) => p.updateProfile("start", event.target.value)} /></Field><Field label="Fecha de fin"><Input value={p.profile.end} placeholder="Actualidad" onChange={(event) => p.updateProfile("end", event.target.value)} /></Field></div><Field label="Descripción"><Textarea value={p.profile.description} placeholder="Qué hacías en el puesto" onChange={(event) => p.updateProfile("description", event.target.value)} /></Field><Field label="Logros"><Textarea value={p.profile.achievements} placeholder="Un resultado concreto" onChange={(event) => p.updateProfile("achievements", event.target.value)} /></Field></div></>;
    case 5: return <><CvNote show={p.cvParsed} /><div className="sheet-field-grid"><Field label="Institución"><Input value={p.profile.institution} placeholder="Universidad" onChange={(event) => p.updateProfile("institution", event.target.value)} /></Field><Field label="Carrera o título"><Input value={p.profile.degree} placeholder="Licenciatura" onChange={(event) => p.updateProfile("degree", event.target.value)} /></Field><Field label="Área"><Input value={p.profile.area} placeholder="Administración" onChange={(event) => p.updateProfile("area", event.target.value)} /></Field><Field label="Fechas"><Input value={p.profile.studyDates} placeholder="2018 — 2022" onChange={(event) => p.updateProfile("studyDates", event.target.value)} /></Field></div></>;
    case 6: return <><p className="sheet-copy">Elegí sólo habilidades que realmente puedas defender.</p><CvNote show={p.cvParsed} /><div className="relative mb-4"><Search className="sheet-field-icon" /><Input className="pl-11" placeholder="Agregar una habilidad y presionar Enter" onKeyDown={(event) => { if (event.key === "Enter" && event.currentTarget.value.trim()) { p.toggle("skills", event.currentTarget.value.trim()); event.currentTarget.value = ""; } }} /></div>{chips("skills", [...new Set([...(p.selected["skills"] ?? []), ...skills])])}</>;
    case 7: return <><div className="sheet-field-grid"><Field label="Idioma"><SelectLike options={["Español", "Inglés", "Portugués"]} value={p.profile.language} onChange={(value) => p.updateProfile("language", value)} /></Field><Field label="Nivel"><SelectLike options={["Básico", "Intermedio", "Avanzado", "Profesional", "Nativo"]} value={p.profile.level} onChange={(value) => p.updateProfile("level", value)} /></Field></div></>;
    case 8: return <><Input className="mb-4" placeholder="Agregar un puesto y presionar Enter" onKeyDown={(event) => { if (event.key === "Enter" && event.currentTarget.value.trim()) { p.toggle("roles", event.currentTarget.value.trim()); event.currentTarget.value = ""; } }} />{chips("roles", [...new Set([...(p.selected["roles"] ?? []), "Enfermería", "Administración", "Ventas", "Docencia", "Logística", "Ingeniería", "Atención al cliente", "Desarrollo de software"])])}<ToggleRow label="También mostrar puestos similares" /></>;
    case 9: return <><SectionLabel>Tipo de trabajo</SectionLabel>{chips("employment", ["Full-time", "Part-time", "Contractor", "Freelance"])}</>;
    case 10: return <><Field label="Ciudad o país"><Input value={p.searchPreferences.location} onChange={(event) => updateSearch("location", event.target.value)} /></Field><ToggleRow label="¿Trabajarías remoto para empresas de otros países?" /><SectionLabel>¿Te mudarías por una buena oportunidad?</SectionLabel>{chips("relocate", ["Sí", "No", "Depende"])}</>;
    case 11: return <><div className="sheet-field-grid sheet-field-grid-3"><Field label="Moneda"><SelectLike options={["USD", "ARS", "MXN", "BRL"]} /></Field><Field label="Mínimo esperado"><Input inputMode="numeric" defaultValue="3200" /></Field><Field label="Período"><SelectLike options={["Mensual", "Anual"]} /></Field></div><label className="mt-5 flex items-center gap-3 text-sm"><Checkbox /> No quiero filtrar por salario</label></>;
    case 12: return <>{chips("seniority", ["Entry level", "Junior", "Semi Senior", "Senior", "Lead", "Manager", "Director"])}<p className="sheet-help">Podés elegir niveles adyacentes.</p></>;
    case 13: return <p className="sheet-copy">La autorización laboral, las visas y otras preguntas específicas se responden al elegir las vacantes. Guardamos únicamente tus respuestas explícitas para cada formulario.</p>;
    case 14: return <><p className="text-sm">Las preguntas de visa y autorización laboral se responden por vacante. Nunca las inferimos del CV.</p><div className="mt-5 space-y-3">{["La información que proporcioné es verdadera.", "Aplica puede reformular mi CV, pero nunca inventar experiencia, estudios o habilidades.", "Permito enviar el CV a los puestos que seleccione. Para envíos automáticos voy a dar una autorización adicional en Vacantes. (Opcional)"].map((text, index) => <label key={text} className="sheet-consent"><Checkbox checked={p.consents[index] ?? false} onCheckedChange={() => { const next = [...p.consents]; next[index] = !next[index]; p.setConsents(next); }} /><span>{text}</span></label>)}</div></>;
    default: return null;
  }
}

function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="sheet-field"><span>{label}</span>{children}</label>; }
function SectionLabel({ children }: { children: ReactNode }) { return <h3 className="mb-3 mt-6 text-sm font-medium first:mt-0">{children}</h3>; }
function AddButton({ children }: { children: ReactNode }) { return <Button type="button" variant="outline" size="sm" className="mt-4"><Plus />{children}</Button>; }
function SelectLike({ options, value, onChange }: { options: string[]; value?: string; onChange?: (value: string) => void }) {
  const current = value ?? "";
  return <select className="sheet-select" value={current} onChange={(event) => onChange?.(event.target.value)}><option value="">Seleccioná una opción</option>{options.map((option) => <option key={option}>{option}</option>)}</select>;
}
function ToggleRow({ label }: { label: string }) { return <div className="mt-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-t border-border pt-5"><span className="min-w-0 text-sm">{label}</span><Switch className="shrink-0" defaultChecked /></div>; }
function Question({ title }: { title: string }) { return <div className="mb-5"><p className="mb-3 text-sm font-medium">{title}</p><div className="grid grid-cols-2 gap-2"><Choice selected onClick={() => undefined}>Sí</Choice><Choice selected={false} onClick={() => undefined}>No</Choice></div></div>; }

