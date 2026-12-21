// Shared between the job list and the worker. Classify the question locally;
// answers can only be copied from profile facts or exact employer options.
type Facts = {
  identity: { city?: string | null };
  education: { institution?: string | null; field?: string | null }[];
  languages: { language: string; level: string }[];
  skills: { name: string }[];
};
type Field = { label?: string; type?: string; demographic?: boolean;
  options?: { label?: string; value?: string }[] };
const clean = (s:string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
  .replace(/[^a-z0-9]+/g," ").trim();
export const declineLabel = (s:string) => /^(?:i )?(?:decline(?: to (?:answer|self identify|disclose|state))?|prefer not to (?:answer|say|disclose|specify|self identify)|do not wish to (?:answer|disclose|self identify)|don t wish to answer|prefiero no (?:responder|decirlo)|no deseo responder)$/.test(clean(s));
export const demographicLabel = (s:string) => /\b(?:disabilit(?:y|ies)|discapacidad(?:es)?|sexual orientation|gender identity|racial|ethnic)\b/i.test(s);
const examples = {
  institution: ["from which university were you graduated or are you graduating","what university do you attend","which university did you attend","university name","en que universidad estudias","nombre de tu universidad"],
  discipline: ["which of these is your degree s discipline","what is your field of study","major field of study","area de estudio"],
  english: ["please select your english proficiency","what is your english level","nivel de ingles","cual es tu nivel de ingles"],
  city: ["in which city do you currently live","current city","city of residence","en que ciudad vivis","ciudad de residencia"],
  ai: ["do you know any ia knowledge if yes which ones","which ai tools do you use","what ai tools do you know","que herramientas de ia usas"]
};
const words=(s:string)=>new Set(s.split(" ").filter(Boolean));
const training=Object.entries(examples).flatMap(([intent,phrases])=>phrases.map(p=>({intent,tokens:words(p)})));
function classify(label:string){
  const question=clean(label.replace(/\?\s*please[ ,]+specify (?:the univerisity were you did your your main degree|only your main degree)[.* ]*$/i,""));
  if(!question) return null;
  const tokens=words(question);
  // Require all terms to be known to the nearest example. Extra qualifiers
  // (e.g. willingness to relocate, years or certificates) change the intent.
  let best=0, result:string|null=null;
  for(const {intent,tokens:sample} of training){
    if(![...tokens].every(t=>sample.has(t))) continue;
    const similarity=Math.sqrt(tokens.size/sample.size);
    if(similarity>=0.93 && similarity>best){best=similarity;result=intent}
  }
  return result;
}
export function profileFact(f:Field,p:Facts):string|null {
  if(!f.label||f.demographic||!["text","textarea","combobox","select","radio"].includes(f.type??""))return null;
  let value:string|undefined|null;
  switch(classify(f.label)){
    case "institution": if(p.education.length===1)value=p.education[0]?.institution;break;
    case "discipline": if(p.education.length===1)value=p.education[0]?.field;break;
    case "city": value=p.identity.city;break;
    case "english": {
      const langs=p.languages.filter(l=>["ingles","english"].includes(clean(l.language)));
      if(langs.length!==1) return null;
      const level=langs[0]!.level;
      const translations:Record<string,string>={basico:"Basic",intermedio:"Intermediate",avanzado:"Advanced",nativo:"Fluent/Native",native:"Fluent/Native"};
      value=f.options?.some(o=>clean(o.label??"")===clean(level))?level:translations[clean(level)]??level;
      break;
    }
    case "ai": value=p.skills.map(s=>s.name.trim()).filter(s=>/^(chatgpt|claude|gemini|copilot|midjourney|runway|turbo ai|openai api|cursor|perplexity|stable diffusion|generative ai|ia generativa)$/i.test(s)).join(", ");break;
  }
  if(!value?.trim()) return null;
  if(!f.options?.length)return ["text","textarea"].includes(f.type??"")?value.trim():null;
  const matches=f.options.filter(o=>o.label&&clean(o.label)===clean(value!));
  return matches.length===1?matches[0]?.value||null:null;
}
