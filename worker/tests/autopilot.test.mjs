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
