import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { randomUUID, createHash } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { greenhousePublicAdapter as adapter } from '../dist/adapters/greenhouse-public.js';
import { prepareAnswers } from '../dist/application/answers.js';
import { buildStructuredResume, validateAgainstProfile, renderAtsHtml } from '../dist/application/resume.js';

const hash = b => createHash('sha256').update(b).digest('hex');
test('local receiver accepts exactly one tailored PDF and returns a matching receipt', async t => {
  const dir = await mkdtemp(join(tmpdir(),'aplica-test-'));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const browser = await chromium.launch({args:['--no-sandbox']});
  t.after(()=>browser.close());
  const page = await browser.newPage({serviceWorkers:'block'});
  const receipts = [];
  const server = createServer(async (req,res)=>{
    res.setHeader('Content-Type','text/html; charset=utf-8');
    if(req.method==='GET' && req.url==='/apply') return res.end(`
      <main><h1>Data Analyst</h1>
      <form id="application-form" method="post" action="/receipt" enctype="multipart/form-data">
      <label for="first_name">First Name</label><input required id="first_name" name="first_name">
      <label for="last_name">Last Name</label><input required id="last_name" name="last_name">
      <label for="email">Email</label><input required type="email" id="email" name="email">
      <label for="resume">Resume/CV</label><input required id="resume" name="resume" type="file" accept=".pdf">
      <button type="submit" id="submit_app">Submit application</button></form></main>`);
    if(req.method!=='POST'||req.url!=='/receipt') return res.writeHead(404).end();
    try {
      const form = await new Response(req,{headers:{'Content-Type':req.headers['content-type']}}).formData();
      const pdf = Buffer.from(await form.get('resume').arrayBuffer());
      assert.equal(pdf.subarray(0,5).toString(),'%PDF-');
      assert.deepEqual(['first_name','last_name','email'].map(k=>form.get(k)),['Ana','Fixture','ana@example.invalid']);
      const id=randomUUID();
      receipts.push({id,digest:hash(pdf),bytes:pdf.length});
      res.end('Thank you for applying. Application ID: '+id);
    }catch(e){console.error(e);res.writeHead(422).end('Invalid submission')}
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  t.after(()=>{server.closeAllConnections();server.close()});
  const origin='http://127.0.0.1:'+server.address().port;
  await page.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
  const job={id:randomUUID(),title:'Data Analyst',description:'SQL reporting',company:'Local Fixture',location:'Argentina',applicationUrl:origin+'/apply',atsType:'greenhouse'};
  const profile={userId:randomUUID(),masterProfileVersion:1,
    identity:{firstName:'Ana',lastName:'Fixture',email:'ana@example.invalid',phone:'',city:'Buenos Aires',country:'Argentina',currentTitle:'Analyst',professionalSummary:'Sales reporting'},
    experience:[{id:'1',company:'Fixture',title:'Analyst',startDate:'2024-01-01',endDate:null,isCurrent:true,description:'Prepared reports.',achievements:[]}],
    education:[],skills:[{id:'1',name:'Painting'},{id:'2',name:'SQL'}],languages:[],verifiedApplicationAnswers:[],links:{linkedin:'',portfolio:''}};
  const cv=buildStructuredResume(job,profile);
  assert.deepEqual(cv.skills,['SQL']);
  assert.ok(validateAgainstProfile(cv,profile).passed);
  await page.setContent(renderAtsHtml(cv,profile));
  assert.match(await page.locator('body').innerText(),/SQL/);
  const resumePath=join(dir,'cv.pdf');
  const pdf=await page.pdf({path:resumePath,format:'A4'});
  const schema=await adapter.inspect(job.applicationUrl,page);
  const decision=await adapter.canSubmit(schema,profile);
  assert.ok(decision.eligible,JSON.stringify(decision));
  const answers=prepareAnswers(schema,profile,job);
  const result=await adapter.submit({job,profile,schema,answers,resumePath,page,dryRun:false});
  assert.equal(result.submitted,true);
  assert.equal(receipts.length,1);
  assert.equal(receipts[0].digest,hash(pdf));
  const proof=await adapter.verify(result);
  assert.equal(proof.verified,true);
  assert.ok(proof.verificationValue.includes(receipts[0].id),proof.verificationValue);
  console.log('LOCAL_RECEIPT',JSON.stringify(receipts[0]),proof.verificationType);
});
