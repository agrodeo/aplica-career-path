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

test('scheduled scan skips incomplete forms, past attempts and excluded jobs before queueing without a browser',async t=>{
  Object.assign(process.env,{SUPABASE_URL:'https://fixture.invalid',SUPABASE_SERVICE_ROLE_KEY:'fixture-only-local-testing',DRY_RUN:'false',RUN_TARGET:'applications'});
  const queued=[],checked=[],writes=[];
  t.mock.method(globalThis,'fetch',async(input,init)=>{
    const url=new URL(input.toString());
    assert.equal(url.host,'fixture.invalid');
    const table=url.pathname.split('/').pop();
    let result=[];
    if(table==='aplica_autopilot'){
      if(init.method==='PATCH') writes.push(JSON.parse(init.body));
      else result=[{user_id:'fixture',token:'session',daily_limit:1,prefs}];
    }
    if(table==='jobs')result=['old','blocked','ready','other'].map(id=>({...job,id,application_url:job.application_url+id,application_schema_id:id,title:id==='other'?'Director':job.title}));
    if(table==='profiles')result=[{first_name:'Test',last_name:'Candidate',email:'test@example.invalid'}];
    if(table==='experiences')result=[{title:'Data Analyst'}];
    if(table==='application_attempts')result=[{job_id:'old'}];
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
  assert.deepEqual(queued,[{p_job:'ready',p_schema:'ready',p_token:'session',p_url:job.application_url+'ready',p_user:'fixture'}]);
  assert.equal(writes[0].last_result,'1 en cola.');
});
