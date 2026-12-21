import test from 'node:test';
import assert from 'node:assert/strict';
import 'tsx/esm';
const {score}=await import('../scripts/pilot-match.mjs');
const job={title:'Data Analyst',companies:{name:'Test'},location:'Argentina',country:'ar',remote_type:'remote',employment_type:'full-time',application_url:'https://jobs.ashbyhq.com/test/1',ats_type:'ashby'};
const prefs={target_roles:['Data Analyst'],target_locations:['Argentina'],remote_allowed:true,minimum_match_score:80};
test('pilot accepts explicit role and location',()=>assert.ok(score(job,prefs,[])>=80));
test('pilot blocks mismatched or unverified scope',()=>{
 for(const change of [{title:'Data Scientist'},{title:'Senior Data Analyst'},{location:'Berlin',country:'DE'},{remote_type:null},{application_url:'https://jobs.ashbyhq.com.example.com/'},{description:'Must be based in Canada.'}])
 assert.equal(score({...job,...change},prefs,[]),0,JSON.stringify(change));
 for(const change of [{excluded_companies:['Test']},{minimum_salary:200},{remote_allowed:false},{target_roles:[]},{minimum_match_score:99}])
 assert.equal(score(job,{...prefs,...change},[]),0);
});

test('unattended scan through a verified receipt, with a final pause check',async t=>{
  Object.assign(process.env,{SUPABASE_URL:'https://fixture.invalid',SUPABASE_SERVICE_ROLE_KEY:'fixture-only-local-testing',DRY_RUN:'false',RUN_TARGET:'applications'});
  const queued=[],checked=[],writes=[];
  const destination='https://job-boards.greenhouse.io/fixture/jobs/12345';
  const item={id:'queue',attempt_id:'attempt',job_id:'ready',user_id:'fixture',batch_id:null};
  const completed=[],posts=[],snapshots=[];
  const failures=[],retries=[];
  let guards=0,pause=false,loseReceipt=false;
  t.mock.method(globalThis,'fetch',async(input,init)=>{
    const url=new URL(input.toString());
    assert.equal(url.host,'fixture.invalid');
    const table=url.pathname.split('/').pop();
    let result=[];
    if(url.pathname.startsWith('/storage/'))return Response.json({Key:'fixture'});
    if(table==='claim_application')result=queued.map(()=>item);
    if(table==='aplica_dispatch_mode')result=(++guards===3 && pause)?'paused':'auto';
    if(table==='resume_variants'&&init.method==='POST')result=[{id:'resume'}];
    if(table==='application_snapshots')snapshots.push(JSON.parse(init.body));
    if(table==='application_queue')result=[{attempt_id:item.attempt_id}];
    if(table==='fail_application')failures.push(JSON.parse(init.body));
    if(table==='retry_application')retries.push(JSON.parse(init.body));
    if(table==='complete_application'&&loseReceipt)return Response.json({message:'network timeout'},{status:400});
    if(table==='complete_application'){completed.push(JSON.parse(init.body));result='verified';}
    if(table==='aplica_autopilot'){
      if(init.method==='PATCH') writes.push(JSON.parse(init.body));
      else result=[{user_id:'fixture',token:'session',daily_limit:1,prefs}];
    }
    if(table==='jobs')result=['old','blocked','ready','other'].map(id=>({...job,id,is_active:true,auto_apply_eligible:true,application_url:id==='ready'?destination:job.application_url+id,ats_type:id==='ready'?'greenhouse':'ashby',application_schema_id:id,title:id==='other'?'Director':job.title}));
    if(table==='jobs'&&url.searchParams.has('id'))result=result.filter(j=>j.id==='ready');
    if(table==='profiles')result=[{first_name:'Test',last_name:'Candidate',email:'test@example.invalid'}];
    if(table==='experiences')result=[{title:'Data Analyst',id:'1',company:'Fixture',start_date:'2024-01-01',end_date:null,is_current:true,description:'Prepared reports.'}];
    if(table==='application_attempts'&&!url.searchParams.has('status'))result=[{job_id:'old'}];
    if(table==='application_schemas'){
      const id=url.searchParams.get('id').slice(3);
      checked.push(id);
      result=[{id,valid:true,supports_file_upload:true,supports_auto_submit:true,
        fields:[{type:'file',canonicalKey:'resume',required:true,label:'Resume'},...(id==='blocked'?[{label:'Expected salary',answerKey:'salary',type:'text',required:true}]:[])]}];
    }
    if(table==='enqueue_aplica_auto'){queued.push(JSON.parse(init.body));result='queued';}
    if(init.headers.get('accept')?.includes('vnd.pgrst.object'))result=result[0];
    return Response.json(result);
  });
  await import('../scripts/autopilot.mjs');
  assert.deepEqual(checked,['blocked','ready']);
  assert.deepEqual(queued,[{p_job:'ready',p_schema:'ready',p_token:'session',p_url:destination,p_user:'fixture'}]);
  assert.equal(writes[0].last_result,'1 en cola.');
  const {getBrowser,closeBrowser}=await import('../dist/browser/browser.js');
  const {processApplication}=await import('../dist/queue/processor.js');
  const {claimApplications}=await import('../dist/queue/claim.js');
  const browser=await getBrowser();
  t.after(closeBrowser);
  const contextFactory=browser.newContext.bind(browser);
  // Intercept every Chromium request, including all unknown routes. No external traffic.
  t.mock.method(browser,'newContext',async options=>{
    const ctx=await contextFactory({...options,serviceWorkers:'block'});
    await ctx.route('**/*',async route=>{
      const request=route.request();
      if(request.url()===destination && request.method()==='GET')return route.fulfill({contentType:'text/html',body:`
        <form id="application-form" method="post" action="/receipt" enctype="multipart/form-data">
        <label for="first_name">First Name</label><input required id="first_name" name="first_name">
        <label for="last_name">Last Name</label><input required id="last_name" name="last_name">
        <label for="email">Email</label><input required type="email" id="email" name="email">
        <label for="resume">Resume/CV</label><input required id="resume" name="resume" type="file" accept=".pdf">
        <button type="submit" id="submit_app">Submit application</button></form>
        <script>
        // Chromium omits file bytes from intercepted multipart bodies. Serialize
        // the selected file in this isolated form so the receiver can verify it.
        document.querySelector('form').onsubmit=async event=>{
          event.preventDefault();
          const data=new FormData(event.currentTarget);
          const bytes=new Uint8Array(await data.get('resume').arrayBuffer());
          const pdf=btoa(Array.from(bytes,x=>String.fromCharCode(x)).join(''));
          const response=await fetch('/receipt',{method:'POST',body:JSON.stringify({email:data.get('email'),pdf})});
          document.body.innerText=await response.text();
        };
        </script>`});
      if(request.url()===new URL('/receipt',destination).href && request.method()==='POST'){
        posts.push(JSON.parse(request.postData()));
        return route.fulfill({contentType:'text/html',body:'Thank you for applying. Application ID: 123456789'});
      }
      return route.abort();
    });
    return ctx;
  });
  const [claimed]=await claimApplications();
  assert.deepEqual(claimed,item);
  pause=true;
  await processApplication(claimed);
  assert.equal(guards,3);
  assert.equal(posts.length,0);
  assert.equal(completed.length,0);
  pause=false; guards=0;
  await processApplication({...claimed,id:'queue2',attempt_id:'attempt2'});
  assert.equal(guards,3);
  assert.equal(posts.length,1);
  assert.equal(Buffer.from(posts[0].pdf,'base64').subarray(0,5).toString(),'%PDF-');
  assert.equal(posts[0].email,'test@example.invalid');
  assert.equal(snapshots.length,1);
  assert.equal(completed.length,1);
  assert.match(completed[0]._submission_reference,/123456789/);
  // A new synthetic attempt loses its DB acknowledgement after the employer's POST.
  loseReceipt=true;
  await processApplication({...claimed,id:'queue3',attempt_id:'attempt3'});
  assert.equal(posts.length,2);
  assert.equal(completed.length,1);
  assert.equal(failures.at(-1)._status,'submitted_unverified');
  assert.equal(failures.at(-1)._queue_id,'queue3');
  assert.equal(retries.length,0);
});
