const fs=require('fs'), vm=require('vm'), assert=require('assert')
const data={},nodes={},node=id=>nodes[id]??={innerHTML:'',textContent:'',scrollIntoView(){},value:''}
const env={document:{getElementById:node,querySelector:node},window:{addEventListener(){}},localStorage:{getItem:k=>data[k],setItem:(k,v)=>data[k]=v},sessionStorage:{getItem(){},removeItem(){}},URL,URLSearchParams,structuredClone,crypto,location:{href:'https://example.org/aplica/academia.html',hash:''},setTimeout,clearTimeout,scrollTo(){},console}
const run=s=>vm.runInContext(s,env)
vm.createContext(env);run(fs.readFileSync(require('path').join(__dirname,fs.existsSync(require('path').join(__dirname,'academia.html'))?'academia.html':'../../public/academia.html'),'utf8').split('<script>')[1].split('</script>')[0])
function inspect(){
 let html=run('app.innerHTML')
 for(const [_,code] of html.matchAll(/on\w+="([^"]+)"/g))new Function(code)
 assert(!html.includes('undefined'),html.slice(0,200))
}
for(let i=0;i<40;i++){
 const art=run('figureFor('+i+')')
 assert(art.includes('<svg')&&!art.includes('undefined'))
}
run('front()');inspect()
for(let j=0;j<4;j++){run('diagnose('+j+');pickDegree('+j+',0)');inspect()}
run('overview()');inspect()
run('lesson(11,0,true);lesson(11,3,true);el("numAns").value=String(compute(11,variant(11,0)));practice(11)');assert(!run('rec().done[11]'))
function solveField(i){
 run('verifyFields('+i+')')
 assert(!run('practiceOK('+i+')'))
 const written={13:'El miércoles el depósito revisará el paquete. La entrega sigue pendiente.',15:'Teo prepara el informe el viernes. La apertura sigue pendiente.',20:'A las 16 informaremos las novedades.',23:'Extraé de [NOTA] para [LECTOR]. Si falta día marcá pendiente, si hay dos distintos marcá conflicto.'}
 if(written[i])run('writeField('+i+',-1,'+JSON.stringify(written[i])+')')
 run('checkFields('+i+').forEach((f,n)=>writeField('+i+',n,f[1]));verifyFields('+i+')')
 assert(run('practiceOK('+i+')'))
 for(const [_,code] of node('practiceResult').innerHTML.matchAll(/onclick="([^"]+)"/g))new Function(code)
}
run('startBasics(2);basicPage(0,1);el("spotText").value="informe";spotClaim()')
assert(node("spot").innerHTML.includes("Falta confirmar"))
run('el("spotText").value="revisar los costos";spotClaim()')
assert(node("spot").innerHTML.includes("<svg"))
run('basicPage(0,2);writeField(0,0,"Leo");mem=JSON.parse(localStorage.getItem(key));fin=mem.finance;startBasics(2)')
assert(run('app.innerHTML').includes('value="Leo"'))
for(let i=0;i<10;i++){
 for(let step=0;step<3;step++){run('basicPage('+i+','+step+')');inspect()}solveField(i);inspect()
}
assert.equal(run('baseDone()'),10)
assert(run('fieldReport(0,10)').includes('Lucía'))
assert(run('writingError(20,"Te avisamos a las 16 y a las 18")'))
console.log('Fundamentos: 10 practices, recovery, correction and export OK')

function answerTest(bad){
 for(let k=0;k<10;k++){
  inspect()
  run('(()=>{let t=rec().test,[n,c]=t.items[t.pos];el("examNum").value='+ (bad?'"-99999"':'String(compute(n,variant(n,t.round+1)))')+';submitQ('+(bad?1:0)+')})()')
 }
 inspect()
}
function completeSeminar(k,id){
 const j=run('seminarIndex('+k+','+id+')')
 if(j<0)return
 inspect()
 assert(run('app.innerHTML').includes('Verificar los resultados'))
 run('verifyLab('+k+','+j+')')
 assert(!run('labRecord('+k+','+j+').checked'))
 run('mem=JSON.parse(localStorage.getItem(key));fin=mem.finance;front();follow('+k+')')
 inspect();assert(run('app.innerHTML').includes('Verificar los resultados'))
 run('(()=>{const k='+k+',j='+j+',s=seminars[k][j];editLab(k,j,"a",String(s[7][1]));editLab(k,j,"b",String(s[8][1]));editLab(k,j,"reason","Comparé los datos de la fuente original y revisé cada cifra en la planilla para detectar errores antes de enviar mi recomendación.");verifyLab(k,j)})()')
 assert(run('labRecord('+k+','+j+').checked'))
 run('editLab('+k+','+j+',"change","Al modificar el supuesto se requiere un nuevo cálculo independiente y verificar si las condiciones de aprobación siguen siendo válidas.");verifyLab('+k+','+j+',true)')
 assert(run('labRecord('+k+','+j+').passed'))
 run(k===3?'lesson('+id+',3)':'classPage('+k+','+id+',2)')
 inspect()
}
for(let k=0;k<5;k++){
 assert.equal(run('workload('+k+').hours'),[8,10,11,26,12][k])
 for(let j=0;j<4;j++){run('seminar('+k+','+j+',true)');inspect()}
}
run('begin()')
for(let m=0;m<8;m++){
 assert.equal(run('current()'),m)
 run('modulePage('+m+')');inspect()
 for(let n=m*5;n<m*5+5;n++){
  run('lesson('+n+',0);lesson('+n+',1)');inspect()
 assert(run('app.innerHTML').includes('aiReply'))
 run('demoStep('+n+',1);demoStep('+n+',2);el("aiReply").value="A: -99";checkAI('+n+')')
 assert(!run('aiRecord('+n+').checked'))
 const ans=run('(()=>{let n='+n+',v=example(n);return [...v,compute(n,v).toFixed(2),exercises[n][1]]})()')
 node('aiReply').value=['A','B','C','TOTAL','CITA'].map((a,j)=>a+': '+ans[j]).join('\n')
 run('checkAI('+n+')')
 assert(run('aiRecord('+n+').checked'),n+' '+node('aiFeedback').innerHTML)
 run('revealAI('+n+')')
 for(let k=1;k<=3;k++){run('lesson('+n+','+k+')');inspect()}
  completeSeminar(3,n)
  run('finance();resume()');assert(run('app.innerHTML').includes('numAns'))
  run('el("numAns").value="1234567";practice('+n+')');assert(!run('rec().done['+n+']'))
  run('el("numAns").value=compute('+n+',variant('+n+',0)).toFixed(2);practice('+n+')');inspect()
  assert(run('rec().done['+n+']'))
 }
 run('exam('+m+')');assert(!run('rec().test'))
 for(let n of run('modules['+m+'][2]')){
  if(n<6)run('coreLab('+n+');Object.assign(active,{control:lessons['+n+'][5],draft:"e".repeat(60),revision:"v".repeat(60)});coreCheck('+n+')')
  else if(n<14)run('finLab('+(n-6)+');Object.assign(active,{nums:cases(fin.seed)['+(n-6)+'][7].map(a=>String(a[1])),round:3,ask:"a".repeat(60),reply:"b".repeat(60),audit:"1".repeat(60),retry:"c".repeat(60),change:"d".repeat(60),memo:"2".repeat(200)});verifyFin('+(n-6)+',true)')
  else run('machine();el("feature").value="ok";runModel();active.cash=String(.9*(fit().tree[1]+invoices.slice(96).reduce((a,r)=>a+r[2]*r[3],0)));active.explain="a".repeat(150);checkModel()')
  assert(run('labOK('+n+')'),String(n)+node('feedback').textContent)
 }
 run('exam('+m+');startTest('+m+')');answerTest(true);assert.equal(run('current()'),m)
 run('startTest('+m+')');answerTest(false)
}
run('project()');inspect()
run('projectFields.forEach((f,j)=>updateProject(j,String(f[1])));checkProject(false);updateProject(8,"1");updateProject(9,"Simulación 1. ".repeat(25));checkProject(true);startTest(8)')
answerTest(false)
assert.equal(run('tally()'),65)
run('finance()');inspect()
assert(run('app.innerHTML').includes('98 %'))
run('portfolioF()');inspect()
console.log('Full path OK, 40 lessons, 15 labs, 8 fail/retry tests, capstone and final exam')
run('lesson(0,2); el("cell0").value="40"; el("cell1").value="20"; el("cell2").value="3";updateSheet(0)')
assert.equal(node('outD').textContent,'100')
run('mem=JSON.parse(localStorage.getItem(key));fin=mem.finance;lesson(0,2)')
assert.equal(run('storedSheet(0)[1]'),20)
assert(run('app.innerHTML').includes('value="20"'))
console.log('Saved values restored')
run('front()');inspect();assert.equal((run("app.innerHTML").match(/class=degree /g)||[]).length,5)
for(let k of [0,1,2,4]){
const before=run('rec().lastCourse')
run('openDegree('+k+')');inspect()
run('trackProject('+k+')');inspect()
assert(run('app.innerHTML').includes('Vista previa'))
assert.equal(run('rec().lastCourse'),before)
run('follow('+k+')');inspect()
assert(run('app.innerHTML').includes('Ir a la práctica'))
for(let id of run('degrees['+k+'][5]')){
for(let stage=0;stage<3;stage++){
 if(k===0&&stage===2){
  run('classPage(0,'+id+',2)')
  assert(!run('trackState(0).units['+id+']'))
  assert(run('app.innerHTML').includes('Comprobar entrega'))
  solveField(10+run('degrees[0][5].indexOf('+id+')'))
 }
 run('classPage('+k+','+id+','+stage+')');inspect()
 run('mem=JSON.parse(localStorage.getItem(key));fin=mem.finance;front();follow('+k+')');inspect()
 assert.equal(run('trackState('+k+').pages['+id+']'),stage)
 if(stage===2)completeSeminar(k,id)
 if(k===0&&stage===2)assert(node('unitResult').innerHTML.includes('Clase completada'))
 else assert(run('app.innerHTML').includes(['Ir a la práctica','Copiar consigna','Revisar mi respuesta'][stage]))
}
if(k!==0){
 run('saveCheck('+k+','+id+',"incorrecto");applyCheck('+k+','+id+')')
 assert(!run('trackState('+k+').units['+id+']'))
 run('saveCheck('+k+','+id+',transfer['+k+'][degrees['+k+'][5].indexOf('+id+')][1]);applyCheck('+k+','+id+')')
 assert(run('trackState('+k+').units['+id+']'))
}
}
run('follow('+k+')');inspect()
assert(run('app.innerHTML').includes('Proyecto · Paso 1'))
if(k===2)run('for(let lim of [80,100]){el("flowCap").value=String(lim);runFlow()}')
if(k===4){for(let j of [0,1,2]){run('simStart('+j+');simAct(6)');assert.equal(run('simulation.phase'),0);for(let action of [[0,1,2,3],[0,1,2,4],[0,1,5]][j])run('simAct('+action+')');inspect()}}
run('trackProject('+k+')');inspect()
assert(run('app.innerHTML').includes('Comprobar archivo'))
const files=['diseño;Lara;confirmado\npublicación;Teo;propuesto\nrevisión;sin asignar;pendiente','Norte;50;40;80%\nSur;100;60;60%',run('JSON.stringify(sortRequests(batchDemo,80))'),null,'[{"id":"G1","saldo":0,"accion":"cerrar"},{"id":"G2","saldo":240,"accion":"derivar"},{"id":"G3","saldo":null,"accion":"consultar"}]']
node('labPaste').value='invalid';run('checkArtifact('+k+')');assert(!run('trackState('+k+').artifact'))
node('labPaste').value=files[k];run('checkArtifact('+k+')');assert(run('trackState('+k+').artifact'))
run('follow('+k+')');inspect();assert(run('app.innerHTML').includes('Revisá un caso nuevo'))
run('saveDraft('+k+',"test");el("shortAnswer").value=String(projectInfo['+k+'][4]);finishTrack('+k+')')
assert(!run('trackState('+k+').done'))
for(let i=0;i<3;i++){
 node('opt'+i+'_0').setAttribute=node('opt'+i+'_1').setAttribute=node('opt'+i+'_2').setAttribute=()=>{}
 run('chooseReview('+k+','+i+',reviews['+k+']['+(i+2)+'][1])')
}
run('follow('+k+')');inspect();assert(run('app.innerHTML').includes('Tu entrega'))
run('finishTrack('+k+')')
assert(!run('trackState('+k+').done'))
run('saveDraft('+k+',"Una entrega desarrollada que incluye los criterios de revisión, los registros disponibles, las decisiones tomadas y las dudas que debe resolver la persona responsable del equipo.");finishTrack('+k+')')
assert(run('trackState('+k+').done'))
run('trackProject('+k+')');inspect()
testCase(k)
run('chooseReview('+k+',0,(reviews['+k+'][2][1]+1)%3)')
assert(!run('trackState('+k+').done'))
}
console.log('Five routes passed')
function testCase(k){
 run('challenge('+k+');gradeCase('+k+')');inspect()
 assert(node('caseError').textContent.includes('Completá'))
 for(let i=2;i<5;i++)for(let j=1;j<=3;j++)node('c'+i+'_'+j).setAttribute=()=>{}
 const v=run('trackState('+k+').assessment.v')
 run('for(let i=0;i<5;i++)answerCase('+k+',i,i<2?"-1":2);gradeCase('+k+')');inspect()
 assert(run('app.innerHTML').includes('Revisá tus respuestas'))
 run('gradeCase('+k+')')
 assert.equal(run('trackState('+k+').assessment.score'),0)
 run('challenge('+k+',true)')
 assert.notEqual(v,run('trackState('+k+').assessment.v'))
 for(let i=0;i<5;i++){
  run('answerCase('+k+','+i+','+(i<2?'String(freshCase('+k+',trackState('+k+').assessment.v)['+(i+2)+'][1])':'1')+');nextQuestion('+k+')')
  run('mem=JSON.parse(localStorage.getItem(key));fin=mem.finance;front();follow('+k+')');inspect()
  assert.equal(run('trackState('+k+').assessment.page'),i+1)
 }
 run('editQuestion('+k+',2);answerCase('+k+',2,2);nextQuestion('+k+')');inspect()
 assert.equal(run('trackState('+k+').assessment.page'),5)
 run('editQuestion('+k+',2);answerCase('+k+',2,1);nextQuestion('+k+');gradeCase('+k+')')
 inspect();assert.equal(run('trackState('+k+').assessment.score'),5)
 assert(run('app.innerHTML').includes('Descargar carpeta'))
 run('(()=>{const fn=saveFile;saveFile=(n,s)=>el("txt").textContent=s;downloadSummary('+k+');saveFile=fn})()')
 assert(node('txt').textContent.includes('MI PROYECTO'))
run('front();follow('+k+')');inspect()
assert(run('app.innerHTML').includes('Recorrido completado'))
 if(process.env.QA_TMP){
 run('(()=>{const original=saveFile;saveFile=(n,s)=>el("pack").textContent=s;downloadPack('+k+');saveFile=original})()')
 fs.writeFileSync(process.env.QA_TMP+'/'+k+'.json',node("pack").textContent)
 }
}
testCase(3)
run('finance()');assert(run('app.innerHTML').includes('100 %'))
for(let k=0;k<5;k++)assert(run('localReview('+k+',"hola")').includes('Lista'))
console.log('Five exams, saved artifacts, retries and tutor checks OK')
async function verifyWorkshop(){
 const original=run('saveFile')
 env.fetch=async()=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(require('path').join(__dirname,fs.existsSync(__dirname+'/aplica-compras.json')?'aplica-compras.json':'../../public/aplica-compras.json'),'utf8'))})
 run('saveFile=(n,s)=>el("generated").value=s;el("parsedOrders").value=JSON.stringify(batchDemo)')
 await run('fromExtraction({})')
 const flow=JSON.parse(node('generated').value)
 const got=new Function('$input',flow.nodes[2].parameters.jsCode)({all:new Function(flow.nodes[1].parameters.jsCode)})
 assert.equal(got.filter(r=>r.json.ruta==='Revisar').length,6)
 await run('el("parsedOrders").value=JSON.stringify(batchDemo).replace("null","0");fromExtraction({})')
 assert(node('extractionStatus').textContent.includes('Fila 3'))
 env.window.LanguageModel={availability:async()=>'available',create:async()=>({prompt:async()=>'Respuesta de prueba',destroy(){}})}
 await run('writingCoach(1,{})')
 assert(node('writingResult').textContent.includes('Respuesta de prueba'))
 delete env.window.LanguageModel
 await run('writingCoach(1,{})')
 assert(node('writingResult').textContent.includes('Lista de control'))
 console.log('n8n code, extraction validation, mock tutor and fallback OK')
}
verifyWorkshop().catch(e=>{console.error(e);process.exitCode=1})
;(async()=>{
 run('backupPage()');inspect()
 env.copy=run('JSON.stringify(fin)')
 env.confirm=()=>false
 await run('restore({files:[{text:async()=>copy}]})')
 await run('restore({files:[{text:async()=>"{}"}]})')
 assert(node('feedback').textContent.includes("No se pudo leer"))
 env.confirm=()=>true
 run('fin.campus.lastCourse=0')
 await run('restore({files:[{text:async()=>copy}]})')
 assert.equal(run('rec().lastCourse'),JSON.parse(env.copy).campus.lastCourse)
 assert(run('app.innerHTML').includes('Mis otras certificaciones'))
 console.log('Backup restoration OK')
})()
