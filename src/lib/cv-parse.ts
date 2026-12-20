import { skills as skillOptions } from "./aplica-data";

export type CvFields = {
  firstName: string; lastName: string; email: string; phone: string; country: string; city: string;
  company: string; role: string; start: string; end: string; description: string; achievements: string;
  institution: string; degree: string; area: string; studyDates: string; language: string; level: string;
};

export type CvResult = { fields: Partial<CvFields>; skills: string[]; text: string };

const countries = ["Argentina", "México", "Colombia", "Chile", "Uruguay", "Perú", "Brasil", "España"];
const cities = ["Buenos Aires", "Córdoba", "Rosario", "Ciudad de México", "Guadalajara", "Monterrey", "Bogotá", "Medellín", "Santiago", "Montevideo", "Lima", "São Paulo", "Madrid"];
const roleWords = /(manager|analyst|analista|developer|desarrollador|engineer|ingenier|designer|diseñador|lead|marketing|growth|product|data|sales|ventas|consultor|specialist|especialista|coordinador|director|intern|pasant)/i;
const degreeWords = /(licenciatura|licenciado|ingeniería|ingeniero|técnico|tecnicatura|abogac|contador|magíster|maestría|master|mba|bachelor|diplomatura|secundario)/i;
const eduWords = /(universidad|universitario|instituto|facultad|escuela|colegio|utn|uba|itba|tec de monterrey|university)/i;
const dateRange = /((?:ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic|jan|apr|aug|dec)[a-z]*\.?\s*\d{4}|\d{1,2}\/\d{4}|\d{4})\s*(?:-|–|—|a|to|hasta)\s*(actualidad|presente|present|current|hoy|(?:ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic|jan|apr|aug|dec)[a-z]*\.?\s*\d{4}|\d{1,2}\/\d{4}|\d{4})/i;

async function extractPdf(file: File): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  const workerUrl = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data }).promise;
  const pages: string[] = [];
  for (let index = 1; index <= Math.min(pdf.numPages, 8); index += 1) {
    const page = await pdf.getPage(index);
    const content = await page.getTextContent();
    let line = "";
    let lastY: number | null = null;
    const lines: string[] = [];
    for (const item of content.items as Array<{ str?: string; transform?: number[] }>) {
      if (typeof item.str !== "string") continue;
      const y = item.transform?.[5] ?? null;
      if (lastY !== null && y !== null && Math.abs(y - lastY) > 3) { lines.push(line.trim()); line = ""; }
      line += item.str + " ";
      lastY = y;
    }
    lines.push(line.trim());
    pages.push(lines.join("\n"));
  }
  return pages.join("\n");
}

async function extractDocx(file: File): Promise<string> {
  const mammoth = await import("mammoth/mammoth.browser.js");
  const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
  return result.value ?? "";
}

export async function extractCvText(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) return extractPdf(file);
  if (name.endsWith(".docx")) return extractDocx(file);
  return file.text();
}

function monthDate(value:string){
  const match=value.toLowerCase().match(/^([a-z]{3})[a-z]*\.?\s*(\d{4})$/);
  if(!match)return value;
  const month=["ene jan","feb","mar","abr apr","may","jun","jul","ago aug","sep","oct","nov","dic dec"].findIndex(v=>v.split(" ").includes(match[1]));
  return month<0?value:match[2]+"-"+String(month+1).padStart(2,"0");
}

export function parseCvText(raw: string): CvResult {
  const text = raw.replace(/\r/g, "");
  const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
  const fields: Partial<CvFields> = {};

  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.]{2,}/)?.[0];
  if (email) fields.email = email;
  const phone = lines.flatMap(line => line.match(/\+?\d[\d ().-]{7,21}\d/g) ?? [])
    .find(value => !dateRange.test(value) && !/^\d{4}-\d\d-\d\d$/.test(value) && /^\d{9,15}$/.test(value.replace(/\D/g,"")));
  if (phone) fields.phone = phone.trim();

  const firstRole = lines.findIndex(line=>roleWords.test(line) && !line.includes("@"));
  const nameLine = lines.slice(0,firstRole<0?3:Math.min(3,firstRole)).find((line) => {
    if(eduWords.test(line)||degreeWords.test(line)||cities.some(city=>line.includes(city))||
      /\b(SA|SRL|SAS|LLC|Inc|Company|Corp|Ltd|GmbH|English|Español|Inglés|Nativo|Intermedio|Avanzado|Skills|Experiencia|Educación|Resumen|Perfil|Professional|Summary)\b/i.test(line))return false;
    if (roleWords.test(line) || /curriculum|résumé|currículum|experiencia laboral/i.test(line) || line.length > 48 || /\d|@/.test(line)) return false;
    const words = line.split(/\s+/);
    return words.length >= 2 && words.length <= 4 && words.every((word) => /^[A-ZÁÉÍÓÚÑ][\p{L}'.-]*$/u.test(word) || /^[A-ZÁÉÍÓÚÑ]+$/u.test(word));
  });
  if (nameLine) {
    const words = nameLine.split(/\s+/).map((word) => word.length > 2 && word === word.toUpperCase() ? word[0] + word.slice(1).toLowerCase() : word);
    fields.firstName = words[0] ?? "";
    fields.lastName = words.slice(1).join(" ");
  }

  const country = countries.find((item) => new RegExp(item, "i").test(text));
  if (country) fields.country = country;
  const city = cities.find((item) => new RegExp(item, "i").test(text));
  if (city) fields.city = city;

  const roleIndex = lines.findIndex((line) => line.length <= 60 && roleWords.test(line) && !/@/.test(line));
  if (roleIndex >= 0) {
    fields.role = (lines[roleIndex] ?? "").split(/\s+(?:[|·–—-]|at)\s+|[|·]/i)[0].trim();
    const context = lines.slice(roleIndex, roleIndex + 5);
    const inline = context[0]?.split(/\s+(?:[|·–—-]|at)\s+|[|·]/i)[1];
    const companyLine = [inline,context[1]].find(line => line && line.length <= 60 && !dateRange.test(line) && !/@|\d{4}|^[-•]|%|https?:|habilidades|skills|educación|experiencia laboral/i.test(line));
    if (companyLine) fields.company = companyLine.replace(/^(en|at)\s+/i, "").trim();
    const range = context.join(" ").match(dateRange);
    if (range) {
      const from = (range[1] ?? "").trim();
      const to = (range[2] ?? "").trim();
      fields.start = monthDate(from);
      fields.end = /actualidad|presente|present|current|hoy/i.test(to) ? "Actualidad" : monthDate(to);
    }
    const description = lines.slice(roleIndex + 1, roleIndex + 8).find((line) => line.length > 60);
    if (description) fields.description = description;
    const achievement = lines.slice(roleIndex + 1, roleIndex + 12).find((line) => line.length > 40 && /\d+\s*%|aument|reduj|redu|creci|logr|increment|ahorr/i.test(line));
    if (achievement) { fields.achievements = achievement; if (achievement===description) delete fields.description; }
  }

  const institutionLine = lines.find((line) => line.length <= 80 && eduWords.test(line));
  if (institutionLine) {
    fields.institution = institutionLine.replace(/\s*[|·–-]\s*.*$/, "").trim();
    const index = lines.indexOf(institutionLine);
    const around = lines.slice(Math.max(0, index - 2), index + 4);
    const degreeLine = around.find((line) => degreeWords.test(line));
    if (degreeLine) fields.degree = degreeLine.replace(/\s*[|·–-]\s*.*$/, "").trim();
    const range = around.join(" ").match(dateRange);
    if (range) {
      const from = (range[1] ?? "").trim();
      const to = (range[2] ?? "").trim();
      fields.studyDates = `${from} — ${/actualidad|presente|present|current/i.test(to) ? "Actualidad" : to}`;
    }
  }

  const language=text.match(/\b(español|spanish|castellano|inglés|english|portugués|portuguese)\b[ :–—(\-]*(nativ[oa]|native|avanzad[oa]|advanced|profesional|professional|intermedio|intermediate|básico|basic)\b/i);
  if(language){
    fields.language=/english|inglés/i.test(language[1])?"Inglés":/portu/i.test(language[1])?"Portugués":"Español";
    fields.level=/nat/i.test(language[2])?"Nativo":/avan|adv/i.test(language[2])?"Avanzado":/prof/i.test(language[2])?"Profesional":/inter/i.test(language[2])?"Intermedio":"Básico";
  }

  const found = skillOptions.filter((skill) => new RegExp(`(^|[^\\p{L}])${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^\\p{L}]|$)`, "iu").test(text));
  return { fields, skills: found, text };
}

export async function parseCvFile(file: File): Promise<CvResult> {
  const text = await extractCvText(file);
  return parseCvText(text);
}

