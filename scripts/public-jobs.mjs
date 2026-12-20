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
await writeFile("public/bolsa.json",JSON.stringify({asOf:new Date().toISOString(),jobs:jobs.map(({title,company,location,applicationUrl,description})=>({title,company,location,applicationUrl,description:description.slice(0,3500)}))}));
console.log("Unique postings",jobs.length,jobs.filter(ar).length)
