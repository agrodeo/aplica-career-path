import { declineLabel, demographicLabel } from "../application/profile-facts.js";
import type { CanonicalKey } from "./types.js";

/** Label patterns mapped to canonical keys. Order matters: first match wins. */
const PATTERNS: { key: CanonicalKey; patterns: RegExp[] }[] = [
  { key: "full_name", patterns: [/nombre\s+completo/i, /^nombre\s+y\s+apellidos?$/i, /^nome(?:\s+completo)?$/i] },
  { key: "first_name", patterns: [/^first\s*name/i, /given\s*name/i, /^nombre/i, /^primeiro\s+nome/i] },
  { key: "last_name", patterns: [/^last\s*name/i, /family\s*name/i, /surname/i, /^apellido/i, /^sobrenome/i] },
  { key: "full_name", patterns: [/^full\s*name/i, /^name$/i, /nombre\s*completo/i] },
  { key: "email", patterns: [/e-?mail/i, /correo/i] },
  { key: "phone", patterns: [/phone/i, /mobile/i, /tel[eé]fono/i, /telefone|celular/i] },
  { key: "country", patterns: [/^country\b/i, /^pa[ií]s\b/i] },
  { key: "location", patterns: [/^(?:current\s+)?location\b/i, /^(?:current\s+)?city\b/i, /^where are you based\b/i, /^ciudad\b/i, /^ubicaci[oó]n\b/i, /^localiza[cç][aã]o\b/i, /^cidade\b/i] },
  { key: "linkedin", patterns: [/linkedin/i] },
  { key: "portfolio", patterns: [/portfolio/i, /github/i, /portafolio/i] },
  { key: "website", patterns: [/website/i, /personal site/i, /sitio web/i] },
  { key: "resume", patterns: [/resume/i, /^cv\b/i, /curriculum/i, /curr[ií]culum/i, /curr[ií]culo/i] },
  { key: "cover_letter", patterns: [/cover\s*letter/i, /carta de presentaci[oó]n/i, /carta de apresenta[cç][aã]o/i] },
  { key: "current_company", patterns: [/^current\s*(company|employer)\s*[:?]?$/i, /^empresa actual\s*[:?]?$/i] },
  { key: "current_title", patterns: [/current\s*(title|role|position)/i, /puesto actual/i] },
  { key: "work_authorization", patterns: [/legally authorized/i, /work authorization/i, /authorized to work/i, /right to work/i] },
  { key: "sponsorship", patterns: [/sponsorship/i, /visa\s*support/i, /require.*visa/i] },
  { key: "salary_expectation", patterns: [
    /salary\s*(expectation|requirement|range)/i,
    /expected salary/i,
    /compensation\s*(expectation|requirement)/i,
    /pretensi[oó]n salarial/i,
    /aspiraci[oó]n salarial/i,
    /expectativa salarial/i,
    /pretens[aã]o salarial/i,
  ] },
  { key: "relocation", patterns: [/relocat/i, /mudarte/i] },
  { key: "notice_period", patterns: [/notice period/i, /when can you start/i, /start date/i, /disponibilidad/i] },
  { key: "years_experience", patterns: [/years of experience/i, /a[ñn]os de experiencia/i] },
];

const DEMOGRAPHIC_PATTERNS = [
  /gender/i,
  /race|ethnic/i,
  /veteran/i,
  /disability/i,
  /hispanic|latino/i,
  /sexual orientation/i,
  /g[eé]nero/i,
  /discapacidad/i,
];

export function canonicalKeyFor(label: string): CanonicalKey | null {
  const clean = label.replace(/\*/g, " ").replace(/\s+/g, " ").trim();
  for (const entry of PATTERNS) {
    if (entry.patterns.some((pattern) => pattern.test(clean))) return entry.key;
  }
  return null;
}

export function isDemographicQuestion(label: string): boolean {
  return demographicLabel(label) || DEMOGRAPHIC_PATTERNS.some((pattern) => pattern.test(label));
}

/** Finds an explicit decline option for optional demographic questions. */
export function findDeclineOption(options: { label: string; value: string }[]) {
  return options.find((option) => declineLabel(option.label)) ?? null;
}

/**
 * Unknown employer questions still need a stable identity so Aplica can ask the
 * user once and reuse only that explicitly confirmed answer for this form.
 */
export function answerKeyFor(label: string, scope = "", useCanonical = true): string {
  const canonical = canonicalKeyFor(label);
  if (useCanonical && canonical) return canonical;

  const normalized = label
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\*/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

  const scoped = `${scope.trim().toLowerCase()}|${normalized}`;

  let hash = 2166136261;
  for (let index = 0; index < scoped.length; index += 1) {
    hash ^= scoped.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  const slug = normalized.replace(/\s+/g, "-").slice(0, 120) || "question";
  return `custom:${slug}:${(hash >>> 0).toString(36)}`;
}

// Never carry a salary, right to work, or specific tenure across jobs.
// Converting old canonical answers at read time also covers cached inspections.
export function jobAnswerKey(label:string,canonical:string|null,url:string) {
  if(!canonical||!url||!label)return null;
  if(!["salary_expectation","work_authorization","sponsorship","relocation","notice_period","years_experience"].includes(canonical))return null;
  return answerKeyFor(label,url,false);
}
