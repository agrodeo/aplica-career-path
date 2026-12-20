import {writeFile} from "node:fs/promises";
const providers={greenhouse:"jampp invgate oliverargentina twilio gitlab nubank sezzle cloudflare vtex caylent canonical clara ebanx cabify nearsure alpaca arionkoder dept powerdigitalmarketing",ashby:"latamcent the-global-talent-co mural simetrik Pyyne inbeat-agency homevision whippy Skydropx elevenlabs"};
const list=[];let boards=0;
async function pool(items,n,fn){const q=[...items];await Promise.all(Array.from({length:n},async()=>{while(q.length)await fn(q.shift())}))}
await pool(Object.entries(providers).flatMap(([ats,names])=>names.split(" ").map(name=>[ats,name])),4,async([ats,name])=>{
try{
const g=ats==="greenhouse";
const res=await fetch(g?"https://boards-api.greenhouse.io/v1/boards/"+name+"/jobs?content=true":"https://api.ashbyhq.com/posting-api/job-board/"+name,{signal:AbortSignal.timeout(15000)});
if(!res.ok)return;
const data=await res.json();if(!Array.isArray(data.jobs))return;boards++;
for(const j of data.jobs){
const location=String(g?j.location?.name:j.location);
if(!/argentina|buenos aires|latam|latin america|c[oó]rdoba|uruguay|colombia|mexico|méxico|chile|per[uú]|brazil|brasil|montevideo|bogot[aá]/i.test(location)||j.isListed===false)continue;
const applicationUrl=g?j.absolute_url:j.applyUrl;
if(!applicationUrl||!/^https:\/\/(?:job-boards.greenhouse.io|boards.greenhouse.io|jobs.ashbyhq.com)\//.test(applicationUrl))continue;
list.push({id:j.id,company:name,title:j.title,location,applicationUrl,atsType:ats,description:String(g?j.content:j.descriptionPlain).replaceAll('&lt;','<').replaceAll('&gt;','>').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').slice(0,8000)});
}
}catch{}});
const ar=j=>/argentina|buenos aires/i.test(j.location);
list.sort((a,b)=>Number(ar(b))-Number(ar(a)));
console.log('LISTINGS',boards,list.length,list.filter(ar).length);
if(!list.length)throw Error('No live listings');
const jobs=Array.from(new Map(list.map(j=>[j.applicationUrl,j])).values());
console.log("Unique postings",jobs.length,jobs.filter(ar).length)

// Publish only the public projection. The static board remains available during API outages.
const snapshot=new Map(jobs.map(j=>[j.applicationUrl,j]));
let verified=0;
try{
 const r=await fetch(process.env.VITE_SUPABASE_URL+"/rest/v1/rpc/aplica_public_jobs",{
   method:"POST",headers:{apikey:process.env.VITE_SUPABASE_PUBLISHABLE_KEY,"Content-Type":"application/json"},body:"{}",signal:AbortSignal.timeout(18000)
 });
 if(!r.ok)throw Error("RPC "+r.status);
 for(const job of await r.json()){
  const url=new URL(job.applicationUrl);
  if(!["https://job-boards.greenhouse.io","https://boards.greenhouse.io","https://jobs.ashbyhq.com"].includes(url.origin)||url.username||url.password)continue;
  const old=snapshot.get(job.applicationUrl);
  snapshot.set(job.applicationUrl,{...job,description:old?.description||job.description||""});
  verified++;
 }
}catch(e){console.warn("Public form status unavailable",e.message)}
const combined=[...snapshot.values()].sort((a,b)=>Number(ar(b))-Number(ar(a)));
console.log("BOARD",combined.length,"AR",combined.filter(ar).length,"CHECKED",verified,"AR_CHECKED",combined.filter(j=>j.verifiedAt&&ar(j)).length);
await writeFile("public/bolsa.json",JSON.stringify({asOf:new Date().toISOString(),jobs:combined.map(({title,company,location,applicationUrl,verifiedAt,description})=>({title,company,location,applicationUrl,verifiedAt,description:description.slice(0,3500)}))}));
try{
 const settings=await fetch(process.env.VITE_SUPABASE_URL+"/auth/v1/settings",{headers:{apikey:process.env.VITE_SUPABASE_PUBLISHABLE_KEY},signal:AbortSignal.timeout(8000)});
 const auth=await settings.json();
 console.log("AUTH",settings.status,"EMAIL",auth.external?.email,"SIGNUP_DISABLED",auth.disable_signup,"AUTOCONFIRM",auth.mailer_autoconfirm);
}catch{console.warn("Auth health unavailable")}
