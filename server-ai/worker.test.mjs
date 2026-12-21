import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker,{parseDraft,validAnswer} from './worker.mjs';
const input={question:'Describe your SQL experience',job:'Analyst',company:'Test',facts:{lang:'en',title:'Analyst',skills:['SQL'],achievements:['Built weekly reports']}};
test('only professional context reaches the model',()=>{
 assert.deepEqual(parseDraft({...input,email:'example@example.invalid',facts:{...input.facts,phone:'555'}}),input);
 for(const q of ['Describe your salary expectations','Contanos tu experiencia y nacionalidad','Describe your gender','Why do you need a visa?'])assert.equal(parseDraft({...input,question:q}),null);
 for(const a of ['ana@example.invalid','+54 11 5555 5555','https://example.invalid'])assert.equal(parseDraft({...input,facts:{...input.facts,achievements:[a]}}),null);
 assert.equal(validAnswer("I am proficient in Excel.",input),false);
 assert.equal(validAnswer("Tengo dominio avanzado de Excel.",input),false);
 assert.equal(validAnswer('I built 100 new reports.',input),false);
});
test('auth and limits precede model calls',async t=>{
 const old=globalThis.fetch;
 t.after(()=>{globalThis.fetch=old});
 globalThis.fetch=async()=>Response.json({id:'fixture',email_confirmed_at:'now'});
 let calls=0;
 const send=(origin,token,limit)=>worker.fetch(new Request('https://example.invalid/draft',{method:'POST',headers:{origin,authorization:token,'Content-Type':'application/json','Content-Length':'200'},body:JSON.stringify(input)}),{LIMIT:{limit:async()=>({success:limit})},AI:{run:async()=>{calls++;return {response:'I prepared weekly SQL reports.'}}}});
 const token='Bearer '+'a'.repeat(50),origin='https://aplica.lat';
 assert.equal((await send('https://example.invalid',token,true)).status,403);
 assert.equal((await send(origin,'',true)).status,401);
 assert.equal((await send(origin,token,false)).status,429);
 assert.equal(calls,0);
 assert.equal((await send(origin,token,true)).status,200);
 assert.equal(calls,1);
});
