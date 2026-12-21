import { Activity } from "@/components/activity";
import { AutoPilot } from "@/components/auto-pilot";
import { ReusableAnswers } from "@/components/reusable-answers";
import { cloudDraft, suggest, type Context } from "@/lib/auto-apply/drafts";
import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  ArrowUpDown,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { MatchInfo, PageShell, SiteHeader } from "@/components/aplica";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import {
  getAutoApplyOverview,
  listAutoApplyJobs,
  refreshJobMatches,
  startAutoApplyBatch,
} from "@/lib/auto-apply.supabase";
import { saveVerifiedApplicationAnswers } from "@/lib/application-answers.supabase";
import { cn } from "@/lib/utils";
import { multipleChoiceValues } from "@/lib/auto-apply/choice-answers";

export const Route = createFileRoute("/jobs")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/login" });
    const access=await supabase.rpc("aplica_access" as never);
    if(access.error||!(access.data as {plan?:string}|null)?.plan)throw redirect({to:"/upgrade"});
    return { user: data.user };
  },
  head: () => ({
    meta: [
      { title: "Trabajos para vos — aplica" },
      {
        name: "description",
        content: "Oportunidades ordenadas según tu experiencia y preferencias.",
      },
      { property: "og:title", content: "Trabajos para vos — aplica" },
      {
        property: "og:description",
        content: "Encontrá oportunidades que encajan con tu perfil.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: JobsPage,
});

function JobsPage() {
  const navigate = useNavigate();
  const { user } = Route.useRouteContext();

  const jobsQuery = useQuery({
    queryKey: ["auto-apply-jobs", user.id],
    queryFn: async () => {
      await refreshJobMatches();
      return listAutoApplyJobs();
    },
  });
  const overviewQuery = useQuery({
    queryKey: ["auto-apply-overview", user.id],
    queryFn: () => getAutoApplyOverview(),
    refetchInterval:30000,
  });

  const jobs = useMemo(() => jobsQuery.data?.jobs ?? [], [jobsQuery.data]);
  const subscribed = overviewQuery.data?.subscriptionStatus === "active";
  const [query, setQuery] = useState("");
  const [min, setMin] = useState(0);
  const [scope,setScope]=useState("all");
  const [sortMode, setSortMode] = useState<"match" | "recent">("match");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [partial,setPartial]=useState<{id:string;queued:number;skipped:number}|null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!jobs.length) {
      setSelected(new Set());
      return;
    }

    const readyIds = new Set(
      jobs.filter((job) => job.readyForUser).map((job) => job.id),
    );
    setSelected((current) => {
      return new Set([...current].filter((id) => readyIds.has(id)));
    });
  }, [jobs]);

  const filtered = useMemo(
    () =>
      jobs
        .filter(
          (job) =>
            (scope==="all" || (scope==="ready"?job.readyForUser:job.needsUserAnswers)) && (job.matchScore ?? 0) >= min &&
            `${job.title} ${job.company} ${job.location ?? ""}`
              .toLowerCase()
              .includes(query.toLowerCase()),
        )
        .sort((a, b) => {
          if (sortMode === "recent") {
            return freshnessTimestamp(b) - freshnessTimestamp(a);
          }
          const scoreDiff = (b.matchScore ?? 0) - (a.matchScore ?? 0);
          return scoreDiff || freshnessTimestamp(b) - freshnessTimestamp(a);
        }),
    [jobs, query, min, sortMode,scope],
  );

  const selectedIds = filtered
    .filter((job) => job.readyForUser && selected.has(job.id))
    .map((job) => job.id);

  const mutation = useMutation({
    mutationFn: async () => ({result:await startAutoApplyBatch({ data: { jobIds: selectedIds } }),requested:selectedIds.length}),
    onSuccess: async ({result,requested}) => {
      setPartial(null);
      setActionError(null);

      if (result.status === "subscription_required") {
        await navigate({ to: "/upgrade" });
        return;
      }
      if (result.status === "consent_required") {
        setActionError(
          "Necesitamos tu autorización de Auto Apply. Revisá el último paso de tu perfil.",
        );
        return;
      }
      if (result.status === "answers_required") {
        setActionError(
          "Una de las vacantes cambió y ahora necesita una respuesta tuya. Actualizamos la lista.",
        );
        await jobsQuery.refetch();
        return;
      }
      if (result.status === "jobs_unavailable") {
        setActionError(
          "Una o más vacantes dejaron de estar disponibles o ya no cumplen tu match mínimo.",
        );
        await jobsQuery.refetch();
        return;
      }
      if (result.status === "limit_exceeded") {
        const remaining =
          typeof result.results["remaining"] === "number"
            ? result.results["remaining"]
            : 0;
        setActionError(
          `Tu plan tiene ${remaining} postulaciones disponibles en este período. Reducí la selección para continuar.`,
        );
        return;
      }
      if (result.batchId && result.results.queued < requested) {
        setPartial({id:result.batchId,queued:result.results.queued,skipped:requested-result.results.queued});
        setSelected(new Set());
        await jobsQuery.refetch();
        return;
      }
      if (result.batchId) {
        await navigate({
          to: "/applying",
          search: { batch: result.batchId },
        });
      }
    },
    onError: (error: Error) => setActionError(error.message),
  });

  const toggle = (id: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectVisible = () => {
    setSelected((current) => {
      const next = new Set(current);
      for (const job of filtered) {
        if (job.readyForUser) next.add(job.id);
      }
      return next;
    });
  };

  const loading = jobsQuery.isLoading || overviewQuery.isLoading;
  const serverMinimum = jobsQuery.data?.minimumMatchScore ?? 70;
  const matchedCount = jobsQuery.data?.matchedCount ?? 0;
  const readyCount = jobsQuery.data?.readyCount ?? 0;

  const needsAnswersCount = jobsQuery.data?.needsAnswersCount ?? 0;
  const inventoryUpdatedAt = jobsQuery.data?.inventoryUpdatedAt ?? null;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <PageShell className="pb-32">
        <div className="grid items-center gap-5 lg:grid-cols-[1fr_420px]">
          <div>
            <p className="mb-3 text-sm font-medium text-primary">Mi búsqueda</p>
            <h1 className="page-head">{loading?"Buscando trabajos…":matchedCount===0?"0 trabajos que encajan con tu perfil":"Vacantes para vos"}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span>Afinidad desde {serverMinimum}%</span><MatchInfo />
              {inventoryUpdatedAt&&<span>Actualizado el {new Date(inventoryUpdatedAt).toLocaleDateString("es-AR")}</span>}
            </div>
          </div>
          <Activity userId={user.id}/>
        </div>
        {subscribed&&overviewQuery.data?.available!=null&&<div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <strong>{overviewQuery.data.available} de {overviewQuery.data.weeklyLimit} envíos disponibles</strong>
          <span className="text-muted-foreground">{overviewQuery.data.confirmed} confirmados · {overviewQuery.data.reserved} reservados</span>
          <Link to="/upgrade" className="text-primary underline underline-offset-4">Ver plan</Link>
        </div>}
        <AutoPilot userId={user.id} authorized={overviewQuery.data?.consentGranted===true}/>
        <ReusableAnswers userId={user.id} refresh={()=>jobsQuery.refetch()}/>
        <div className="segment mt-7" role="group" aria-label="Filtrar vacantes">
          {([["all","Todas",matchedCount],["ready","Listas para enviar",readyCount],["ask","Faltan respuestas",needsAnswersCount]] as const).map(([id,label,count])=>
            <button key={id} aria-pressed={scope===id} onClick={()=>setScope(id)}>{label} <b>{loading?"…":count}</b></button>)}
        </div>
        <div className="my-4 grid grid-cols-2 gap-2 sm:grid-cols-[1fr_auto_auto]">

          <div className="relative col-span-2 sm:col-span-1">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
            <Input
              aria-label="Buscar vacantes" className="pl-10"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Puesto, empresa o ubicación"
            />
          </div>
          <Button
            variant="outline"
            aria-pressed={min>0} onClick={() => setMin(min ? 0 : Math.max(serverMinimum,90))}
          >
            <SlidersHorizontal />
            {min?"Quitar filtro":"Afinidad ≥ "+Math.max(serverMinimum,90)+"%"}
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              setSortMode((current) =>
                current === "match" ? "recent" : "match",
              )
            }
          >
            <ArrowUpDown />
            {sortMode === "match" ? "Mayor afinidad" : "Más recientes"}
          </Button>
        </div>

        {subscribed && filtered.some(job=>job.readyForUser) && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-surface p-4">
            <div>
              <p className="text-sm font-medium">Elegí dónde querés aplicar</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Sólo podés seleccionar vacantes que ya tengan todas las
                respuestas obligatorias.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={selectVisible}>
              Seleccionar listas
            </Button>
          </div>
        )}

        {partial && <div role="status" className="my-4 rounded-xl border p-4 text-sm">
          En cola: {partial.queued}. Sin procesar: {partial.skipped}. Actualizamos la lista para que puedas revisarla.
          <Link className="ml-2 underline" to="/applying" search={{batch:partial.id}}>Ver progreso</Link>
        </div>}
        {actionError && (
          <p className="mt-5 rounded-lg border border-destructive/20 p-4 text-sm text-destructive">
            {actionError}
          </p>
        )}
        {overviewQuery.error && <p role="alert" className="mt-5 text-sm text-destructive">No pudimos verificar tu plan: {overviewQuery.error.message}</p>}
        {jobsQuery.error && (
          <p className="mt-5 rounded-lg border border-destructive/20 p-4 text-sm text-destructive">
            No pudimos cargar tus trabajos: {jobsQuery.error.message}
          </p>
        )}

        <div className="mt-4">
          {loading ? (
            <div className="py-24 text-center text-sm text-muted-foreground">
              Calculando tu selección…
            </div>
          ) : filtered.length ? (
            filtered.map((job) => (
              <RealJobRow
                key={job.id}
                job={job}
                selectable={subscribed && job.readyForUser}
                selected={selected.has(job.id)}
                onToggle={() => toggle(job.id)}
                onAnswersSaved={async () => {
                  await jobsQuery.refetch();
                }}
              />
            ))
          ) : (
            <div className="py-24 text-center">
              <BriefcaseBusiness className="mx-auto h-8 w-8 text-muted-foreground" />
              <h2 className="mt-5 text-xl font-medium">
                {matchedCount?"No hay vacantes con estos filtros":"Todavía no encontramos coincidencias"}
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
                {matchedCount?"Probá otro puesto o quitá los filtros.":"Revisá los puestos y ubicaciones que elegiste en tu perfil."}
              </p>
              <Button
                className="mt-6"
                variant="outline"
                onClick={() => {
                  setMin(0);setScope("all");if(!matchedCount)void navigate({to:"/profile"});
                  setQuery("");
                }}
              >
                {matchedCount?"Quitar filtros":"Revisar perfil"}
              </Button>
            </div>
          )}
        </div>
      </PageShell>

      {filtered.some(job=>job.readyForUser) && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 py-3 md:px-8">
          <div>
            <p className="text-sm font-medium">
              {subscribed ? selectedIds.length : readyCount} trabajos{" "}
              {subscribed ? "seleccionados" : "listos para aplicar"}
            </p>
            <p className="hidden text-xs text-muted-foreground sm:block">
              Solo se envían las vacantes visibles que marcaste
            </p>
          </div>
          <Button
            disabled={
              loading ||
              readyCount === 0 ||
              (subscribed && selectedIds.length === 0) ||
              mutation.isPending
            }
            onClick={() => {
              if (!subscribed) {
                void navigate({ to: "/upgrade" });
                return;
              }
              mutation.mutate();
            }}
          >
            {mutation.isPending
              ? "Preparando tanda…"
              : subscribed
                ? `Aplicar a ${selectedIds.length}`
                : `Aplicar a ${readyCount} trabajos`}
          </Button>
        </div>
      </div>
      )}
    </div>
  );
}

type MissingQuestion = {
  context?: Context;
  answerKey: string;
  label: string;
  fieldType: string;
  answerType: "boolean" | "text" | "numeric";
  options: Array<{ label: string; value: string }>;
};

type RealJob = {
  id: string;
  title: string;
  company: string;
  logoUrl: string | null;
  location: string | null;
  remoteType: string | null;
  employmentType: string | null;
  seniority: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string | null;
  publishedAt: string | null;
  discoveredAt: string;
  sourceScannedAt: string | null;
  applicationUrl: string | null;
  autoApplyEligible: boolean;
  adapter: string | null;
  matchScore: number | null;
  hardRequirementsMet: boolean;
  explanation: unknown;
  missingQuestions: MissingQuestion[];
  readyForUser: boolean;
  needsUserAnswers: boolean;
  manualApply: boolean;
};

function RealJobRow({
  job,
  selectable,
  selected,
  onToggle,
  onAnswersSaved,
}: {
  job: RealJob;
  selectable: boolean;
  selected: boolean;
  onToggle: () => void;
  onAnswersSaved: () => Promise<void>;
}) {
  const [questionsOpen, setQuestionsOpen] = useState(false);
  const explanation = (job.explanation ?? {}) as {
    matchedSkills?: unknown;
    note?: unknown;
  };
  const matchedSkills = Array.isArray(explanation.matchedSkills)
    ? explanation.matchedSkills.filter(
        (skill): skill is string => typeof skill === "string",
      )
    : [];
  const systemBlocked = job.missingQuestions.some((question) =>
    question.answerKey.startsWith("system:"),
  );
  const questions = job.missingQuestions.filter(
    (question) => !question.answerKey.startsWith("system:"),
  );

  return (
    <article
      className={cn(
        "border-t border-border py-6 first:border-t-0",
        selectable && selected && "bg-selected -mx-3 rounded-lg px-3",
      )}
    >
      <div className="grid gap-4 md:grid-cols-[1fr_auto] md:gap-8">
        <div className="flex min-w-0 gap-4">
          {selectable ? (
            <Checkbox
              checked={selected}
              onCheckedChange={onToggle}
              aria-label={`Seleccionar ${job.title} en ${job.company}`}
              className="mt-2 h-5 w-5"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-xs font-semibold">
              {initials(job.company)}
            </div>
          )}

          <div className="min-w-0">
            <h2 className="text-lg font-medium">
              <Link
                to="/jobs/$id"
                params={{ id: job.id }}
                className="hover:text-primary"
              >
                {job.title}
              </Link>
            </h2>
            <p className="mt-0.5 text-sm text-foreground">{job.company}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {[job.location, job.remoteType, job.employmentType]
                .filter(Boolean)
                .join(" · ") || "Ubicación no informada"}
            </p>
            {formatSalary(job) && (
              <p className="mt-1 text-xs text-muted-foreground">
                {formatSalary(job)}
              </p>
            )}
            {(isSameLocalDay(job.publishedAt) ||
              isSameLocalDay(job.discoveredAt)) && (
              <p className="mt-2 text-xs font-medium text-primary">
                {isSameLocalDay(job.publishedAt)
                  ? "Publicado hoy"
                  : "Nuevo hoy en Aplica"}
              </p>
            )}

            {matchedSkills.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
                {matchedSkills.slice(0, 5).map((skill) => (
                  <span key={skill} className="text-xs text-muted-foreground">
                    <span className="mr-1 text-success">✓</span>
                    {skill}
                  </span>
                ))}
              </div>
            )}

            {job.readyForUser && (
              <p className="mt-4 flex items-center gap-1.5 text-xs font-medium text-success">
                <Check className="h-3.5 w-3.5" />
                Lista para Auto Apply
              </p>
            )}

            {job.manualApply && job.applicationUrl && (
              <Button asChild variant="outline" size="sm" className="mt-4">
                <a
                  href={job.applicationUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Aplicar en sitio
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </Button>
            )}

            {!job.readyForUser && questions.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => setQuestionsOpen((value) => !value)}
              >
                {questionsOpen ? <ChevronUp /> : <ChevronDown />}
                {questions.length === 1
                  ? "Responder 1 pregunta"
                  : `Responder ${questions.length} preguntas`}
              </Button>
            )}

            {systemBlocked && (
              <p className="mt-4 text-xs text-caution">
                Estamos volviendo a verificar el formulario antes de habilitar
                esta postulación.
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 pl-9 md:w-40 md:flex-col md:items-end md:justify-start md:pl-0">
          <div className="text-right">
            <div className="text-xl font-semibold text-primary">
              {Math.round(job.matchScore ?? 0)}%{" "}
              <span className="text-sm font-medium">afinidad</span>
            </div>
            <div className="mt-0.5 text-xs text-muted-foreground">
              perfil ↔ vacante
            </div>
          </div>
        </div>
      </div>

      {questionsOpen && questions.length > 0 && (
        <QuestionEditor
          jobTitle={job.title}
          company={job.company}
          questions={questions}
          onSaved={async () => {
            setQuestionsOpen(false);
            await onAnswersSaved();
          }}
        />
      )}
    </article>
  );
}

function QuestionEditor({
  jobTitle,
  company,
  questions,
  onSaved,
}: {
  jobTitle: string;
  company: string;
  questions: MissingQuestion[];
  onSaved: () => Promise<void>;
}) {
  const saveAnswers = saveVerifiedApplicationAnswers;
  const [writing,setWriting]=useState<string|null>(null);
  const [origins,setOrigins]=useState<Record<string,string>>({});
  const [draftError,setDraftError]=useState<{key:string;message:string}|null>(null);
  async function draft(q:MissingQuestion,server=false){
    if(!q.context||writing)return;
    const key=q.answerKey;
    setDraftError(null);
    setWriting(key);
    try {
      if(server){
        const {data:{session}}=await supabase.auth.getSession();
        if(!session)throw new Error("401");
        const text=await cloudDraft(q.label,jobTitle,company,q.context,session.access_token);
        setValues(old=>old[key]?old:{...old,[key]:text});
        setOrigins(old=>({...old,[key]:"Borrador con IA de Aplica. Verificá cada dato y ajustá el texto antes de guardar."}));
        return;
      }
      const result=await suggest(q.label,jobTitle,company,q.context);
      setValues(old=>old[key]?old:{...old,[key]:result.value});
      setOrigins(old=>({...old,[key]:result.ai?"Borrador con IA local. Revisá los datos antes de guardar.":"Base armada con tu perfil. Ajustala a la pregunta antes de guardar."}));
    } catch(error) {
      const code=error instanceof Error?error.message:"";
      const message=code==="429"?"Llegaste al límite. Esperá un minuto o usá el borrador local.":code==="401"?"Volvé a ingresar para usar la IA.":code==="422"?"Faltan datos para una respuesta fiable. Escribila o usá el borrador local.":"La IA no pudo responder. Probá con el borrador local.";
      setDraftError({key,message});
    } finally {setWriting(null)}
  }
  const [values, setValues] = useState<Record<string, string | boolean>>({});
  const [validationError, setValidationError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async () => {
      const answers = questions.map((question) => {
        const value = values[question.answerKey];
        if (question.fieldType === "checkbox_group") {
          const choices = multipleChoiceValues(value, question.options, true);
          if (!choices) throw new Error(`Seleccioná al menos una opción para: ${question.label}`);
          return { answerKey: question.answerKey, answerType: "text" as const, textValue: JSON.stringify(choices) };
        }
        if (question.answerType === "boolean") {
          if (typeof value !== "boolean") {
            throw new Error(`Respondé: ${question.label}`);
          }
          return {
            answerKey: question.answerKey,
            answerType: "boolean" as const,
            booleanValue: value,
          };
        }

        const text = typeof value === "string" ? value.trim() : "";
        if (!text) throw new Error(`Completá: ${question.label}`);

        if (question.answerType === "numeric") {
          const numericValue = Number(text);
          if (!Number.isFinite(numericValue)) {
            throw new Error(`Ingresá un número válido para: ${question.label}`);
          }
          return {
            answerKey: question.answerKey,
            answerType: "numeric" as const,
            numericValue,
          };
        }

        return {
          answerKey: question.answerKey,
          answerType: "text" as const,
          textValue: text,
        };
      });

      return saveAnswers({ data: { answers } });
    },
    onSuccess: async () => {
      setValidationError(null);
      await onSaved();
    },
    onError: (error: Error) => setValidationError(error.message),
  });

  return (
    <div className="ml-0 mt-5 rounded-lg border border-border bg-surface p-4 md:ml-[60px]">
      <p className="text-sm font-medium">
        {company} necesita algunos datos para {jobTitle}
      </p>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">
        Revisá las respuestas antes de guardarlas. Podés editar cada borrador o escribir desde cero. Guardar no envía la postulación.
      </p>

      <div className="mt-5 space-y-5">
        {questions.map((question) => (
          <div key={question.answerKey}>
          <QuestionInput
            question={question}
            value={values[question.answerKey]}
            onChange={(value) =>
              setValues((current) => ({
                ...current,
                [question.answerKey]: value,
              }))
            }
          />
          {question.context && !values[question.answerKey] && <div className="mt-3 max-w-xl space-y-2">
            <details className="text-xs text-muted-foreground">
              <summary className="cursor-pointer">Qué datos usará la IA de Aplica</summary>
              <p className="mt-2">Pregunta, puesto, empresa y estos datos de tu perfil</p>
              <ul className="list-disc pl-4 break-words">
                {[question.context.title,...question.context.skills,...question.context.achievements].filter(Boolean).map((fact,i)=><li key={i}>{fact}</li>)}
              </ul>
            </details>
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" disabled={!!writing||mutation.isPending} onClick={()=>void draft(question,true)}>
                {writing===question.answerKey?"Redactando…":"Redactar con IA"}
              </Button>
              <Button type="button" size="sm" variant="outline" disabled={!!writing||mutation.isPending} onClick={()=>void draft(question)}>
                Preparar borrador con mi perfil
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">La IA procesa los datos indicados en Cloudflare. El borrador con tu perfil se prepara en este dispositivo.</p>
            {draftError?.key===question.answerKey && <p role="alert" className="text-sm text-destructive">{draftError.message}</p>}
          </div>}
          {origins[question.answerKey] && values[question.answerKey] && <p role="status" className="mt-2 text-xs text-muted-foreground">{origins[question.answerKey]}</p>}
          </div>
        ))}
      </div>

      {validationError && (
        <p className="mt-4 text-sm text-destructive">{validationError}</p>
      )}

      <div className="mt-5 flex justify-end">
        <Button
          size="sm"
          disabled={mutation.isPending || !!writing}
          onClick={() => mutation.mutate()}
        >
          {mutation.isPending ? "Guardando…" : "Guardar respuestas"}
        </Button>
      </div>
    </div>
  );
}

function QuestionInput({
  question,
  value,
  onChange,
}: {
  question: MissingQuestion;
  value: string | boolean | undefined;
  onChange: (value: string | boolean) => void;
}) {
  const cleanOptions = question.options.filter(
    (option) =>
      option.value &&
      !/^(select|choose|please select|seleccion)/i.test(option.label),
  );

  if (question.fieldType === "checkbox_group") {
    const selected = multipleChoiceValues(value, cleanOptions) ?? [];
    return <fieldset className="space-y-2">
      <legend className="text-sm font-medium">{question.label}</legend>
      <p className="text-xs text-muted-foreground">Seleccioná todas las opciones que correspondan.</p>
      {cleanOptions.map(option => <label key={option.value} className="flex items-center gap-3 text-sm">
        <Checkbox checked={selected.includes(option.value)} onCheckedChange={checked => onChange(JSON.stringify(checked === true ? [...selected, option.value] : selected.filter(item => item !== option.value)))} />
        <span>{option.label}</span>
      </label>)}
    </fieldset>;
  }

  return (
    <label className="block">
      <span className="text-sm font-medium">{question.label}</span>

      {question.answerType === "boolean" ? (
        <div className="mt-2 grid grid-cols-2 gap-2 sm:max-w-xs">
          <Button
            type="button"
            variant={value === true ? "default" : "outline"}
            onClick={() => onChange(true)}
          >
            Sí
          </Button>
          <Button
            type="button"
            variant={value === false ? "default" : "outline"}
            onClick={() => onChange(false)}
          >
            No
          </Button>
        </div>
      ) : cleanOptions.length > 0 ? (
        <select
          className="sheet-select mt-2 w-full max-w-xl"
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">Seleccioná una opción</option>
          {cleanOptions.map((option) => (
            <option key={`${option.value}-${option.label}`} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : question.fieldType === "textarea" || question.context ? (
        <Textarea
          className="mt-2 max-w-xl"
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <Input
          className="mt-2 max-w-xl"
          inputMode={question.answerType === "numeric" ? "numeric" : undefined}
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </label>
  );
}

function initials(company: string) {
  return (
    company
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "A"
  );
}

function formatSalary(job: {
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string | null;
}) {
  if (job.salaryMin == null && job.salaryMax == null) return null;
  const range = [job.salaryMin, job.salaryMax]
    .filter((value): value is number => value != null)
    .map((value) =>
      new Intl.NumberFormat("es-AR", {
        maximumFractionDigits: 0,
      }).format(value),
    )
    .join("–");
  return `${job.salaryCurrency ?? ""} ${range}`.trim();
}


function freshnessTimestamp(job: {
  publishedAt: string | null;
  discoveredAt: string | null;
}) {
  const value = job.publishedAt ?? job.discoveredAt;
  if (!value) return 0;
  const timestamp = new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
}

function isSameLocalDay(value: string | null | undefined) {
  if (!value) return false;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return false;
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

