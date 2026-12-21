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
