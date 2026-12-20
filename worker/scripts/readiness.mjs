import {resolveAdapter} from "../dist/adapters/registry.js";
import {withIsolatedPage} from "../dist/browser/context.js";
import {closeBrowser} from "../dist/browser/browser.js";
import {buildStructuredResume,validateAgainstProfile,renderAtsHtml} from "../dist/application/resume.js";
import {prepareAnswers} from "../dist/application/answers.js";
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
const seen=new Set(),sample=[];
for(const j of list)if(!seen.has(j.company)){sample.push(j);seen.add(j.company)}
const profile={identity:{firstName:"Demo",lastName:"Aplica",city:"Buenos Aires",country:"Argentina",phone:"+541155550000",email:"demo@example.invalid",currentTitle:"Analyst",professionalSummary:"Analyst"},skills:[{name:"SQL"},{name:"Excel"},{name:"Python"}],experience:[{id:"1",company:"Demo",title:"Analyst",startDate:"2024-01-01",endDate:null,isCurrent:true,description:"Prepared financial reports in Excel.",achievements:["Prepared monthly SQL reports."]}],languages:[],education:[],links:{linkedin:"",portfolio:""},verifiedApplicationAnswers:[]};
let count=0,ready=0,dry=0;
const pdfs=new Map();
await withIsolatedPage(async page=>{
 for(const job of sample.slice(0,16)){
 const cv=buildStructuredResume(job,profile);
 if(!validateAgainstProfile(cv,profile).passed)throw Error("CV validation failed");
 await page.setContent(renderAtsHtml(cv,profile));
 const path="/tmp/aplica-test-"+pdfs.size+".pdf";
 await page.pdf({path,format:"A4"});
 pdfs.set(job.applicationUrl,path);
 }
 console.log("PDF_OK",pdfs.size);
});
await pool(sample.slice(0,16),3,async job=>{
 try{await withIsolatedPage(async page=>{
 const adapter=resolveAdapter(job.applicationUrl);
 const schema=await adapter.inspect(job.applicationUrl,page);
 const ok=schema.valid&&schema.supportsAutoSubmit&&schema.supportsFileUpload&&!schema.captchaDetected&&!schema.loginRequired;
 if(ok)count++;
 const fits=ok&&(await adapter.canSubmit(schema,profile)).eligible;
 if(fits)ready++;
 console.log("INSPECT",job.company,ok,fits,schema.captchaDetected,schema.unknownRequiredFields.length);
 if(!fits)return;
 const answers=prepareAnswers(schema,profile,job);
 await page.context().setOffline(true);
 const result=await adapter.submit({job,profile,schema,answers,resumePath:pdfs.get(job.applicationUrl),page,dryRun:true});
 if(result.dryRun&&!result.submitted)dry++;
 })}catch(e){console.log("INCOMPLETE",job.company,e.code||e.name)}
});
await closeBrowser();
console.log("CHECKED",sample.slice(0,16).length,"FORM",count,"PROFILE",ready,"OFFLINE_DRY",dry);
await writeFile("sample.json",JSON.stringify({asOf:new Date().toISOString(),jobs:list.slice(0,250)}));
