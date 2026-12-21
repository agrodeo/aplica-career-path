import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareAnswers} from '../dist/application/answers.js';
const profile={identity:{city:'Buenos Aires'},education:[{institution:'UBA',field:'Actuario'}],skills:[{name:'SQL'},{name:'ChatGPT'}],languages:[{language:'Inglés',level:'Avanzado'}],verifiedApplicationAnswers:[]};
function answer(label,choices=[],p=profile){
 const field={answerKey:'custom:question',canonicalKey:null,type:choices.length?'combobox':'text',required:true,label,options:choices.map((label,i)=>({label,value:String(i)}))};
 return prepareAnswers({fields:[field]},p,{})[0];
}
test('profile answers use unique facts and exact option values',()=>{
 assert.equal(answer('From which university were you graduated (or are you graduating)? Please specify the univerisity were you did your your main degree.*').value,'UBA');
 assert.equal(answer('Please, select your English proficiency:*',['Basic','Advanced']).value,'1');
 assert.equal(answer('Do you know any IA knowledge ? If yes, which ones?*').value,'ChatGPT');
 assert.equal(answer('Ciudad de residencia').value,'Buenos Aires');
});
test('do not choose a different degree, graduation date, relocation or legal consent',()=>{
 for(const q of ['On Data Privacy','On Confidentiality Notice','Graduation year','In which city do you currently live?','Which of these is your degree’s discipline?','Are you available to relocate?'])
   assert.throws(()=>answer(q,['São Paulo','Accounting','Acknowledge','2026']),/verified answer/);
 assert.throws(()=>answer('University name',[],{...profile,education:[...profile.education,{institution:'Other'}]}),/verified answer/);
});
test('recognize explicit decline without guessing demographic attributes',()=>{
 const a=answer('Do you live with any disabilities?*',['Yes','No',"I don't wish to answer"]);
 assert.equal(a.source,'decline');assert.equal(a.value,'2');
 assert.throws(()=>answer('Do you live with any disabilities?*',['Yes','No']),/decline option/);
});
import { jobAnswerKey } from '../dist/adapters/field-map.js';
const stored=(canonicalKey,textValue,userConfirmed=true)=>({canonicalKey,textValue,answerType:'text',userConfirmed});
test('remembered facts use employer values, not option indexes or guessed levels',()=>{
 const p={...profile,verifiedApplicationAnswers:[stored('memory:english','B2'),stored('memory:agency','no'),stored('memory:preferred','Ana')]};
 assert.equal(answer('English Level*',['B1 - Intermediate','B2 Upper intermediate: fluent exchange'],p).value,'1');
 assert.equal(answer('What is your level of proficiency in English?',['B2','C1'],p).value,'0');
 assert.throws(()=>answer('English Level*',['B2/C1','C2'],p));
 assert.equal(answer('Do you have experience working at a digital marketing agency?',['No','Yes'],p).value,'0');
 assert.equal(answer('Preferred First Name',[],p).value,'Ana');
 assert.equal(answer('What is your current location?',['Brazil','Argentina'],{...p,identity:{country:'Argentina',city:'Buenos Aires'}}).value,'1');
 assert.throws(()=>answer('Preferred First Name',[],{...p,verifiedApplicationAnswers:[stored('memory:preferred','Ana',false)]}));
 assert.throws(()=>answer('Are you willing to relocate?',['Yes','No'],p));
});
test('salary, sponsorship and tenure answers are scoped to the posting and question',()=>{
 for(const canonicalKey of ['salary_expectation','work_authorization','sponsorship','relocation','notice_period','years_experience']){
   const label='Question about '+canonicalKey;
   const url='https://example.org/jobs/1';
   const saved=jobAnswerKey(label,canonicalKey,url);
   const p={...profile,verifiedApplicationAnswers:[stored(canonicalKey,'global'),stored(saved,'confirmed')]};
   const resolve=(url,label)=>prepareAnswers({url,fields:[{label,canonicalKey,answerKey:canonicalKey,type:'text',required:true}]},p,{})[0];
   assert.equal(resolve(url,label).value,'confirmed');
   assert.throws(()=>resolve(url+'2',label),/verified answer/);
   assert.throws(()=>resolve(url,label+' for SQL'),/verified answer/);
 }
});
