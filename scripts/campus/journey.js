const lessonSteps=['Entender','Practicar','Comprobar']
function hasStarted(k){return k===3?!!rec().started:!!trackState(k).started||learned(k)>0}
function projectStages(k){return [...(k===2?['Simular']:k===4?['Investigar']:[]),'Archivo','Decisiones','Entrega']}
function projectReady(k,step){
 const w=trackState(k)
 switch(step){
 case 'Simular':return !!(w.runs?.[80]&&w.runs?.[100])
 case 'Investigar':return [0,1,2].every(j=>w.traces?.[j])
 case 'Archivo':return !!w.artifact&&!artifactError(k,w.artifact)
 case 'Decisiones':return audited(k)
 default:return !!eligible(k)
 }
}
function pendingProject(k){
 const steps=projectStages(k),i=steps.findIndex(step=>!projectReady(k,step))
 return i<0?steps.length-1:i
}
function nextPlace(k){
 const w=trackState(k),ids=degrees[k][5],a=w.assessment
 if(Number.isInteger(w.activeLab)&&seminars[k][w.activeLab])return ['Taller · '+seminars[k][w.activeLab][0],'Retomar taller','seminar('+k+','+w.activeLab+')']
 if(eligible(k)&&requiredSeminar(k)>=0)return ['Taller · '+seminars[k][requiredSeminar(k)][0],'Completar taller',call('challenge',k)]
 if(eligible(k))return a?.score>=4?['Recorrido completado','Ver mi carpeta',call('challenge',k)]:[a?.score!=null?'Repasá el resultado del caso final':(a?(casePosition(a)===5?'Revisá tus respuestas':'Examen final · Pregunta '+(casePosition(a)+1)+' de 5'):'Caso final · 5 preguntas'),a?.score!=null?'Ver resultado':a?'Retomar examen':'Empezar examen',call('challenge',k)]
 if(k===3){
 if(!rec().started)return ['Clase 1 · '+exercises[0][0],'Comenzar certificación','begin()']
 const t=rec().test
 if(t&&t.pos<10&&t.m===current())return ['Evaluación · Pregunta '+(t.pos+1)+' de 10','Retomar evaluación',call('exam',t.m)]
 const [name,cmd,label]=nextAction()
 return [name,label,cmd]
 }
 const id=ids.includes(w.last)&&!w.units[w.last]?w.last:ids.find(n=>!w.units[n])
 if(k===4&&w.simPending)return ['Agentes · '+scenarios[w.simPending.idx],'Retomar simulación','follow(4)']
 if(id===undefined){
 const j=pendingProject(k)
 return ['Proyecto · '+projectStages(k)[j],w.projectStarted?'Continuar proyecto':'Empezar proyecto','trackProject('+k+','+j+')']
 }
 const step=[0,1,2].includes(w.pages?.[id])?w.pages[id]:0
 return ['Clase '+(ids.indexOf(id)+1)+' de '+ids.length+' · '+units[id][0],hasStarted(k)?'Continuar · '+lessonSteps[step].toLowerCase():'Comenzar certificación','classPage('+k+','+id+','+step+')']
}
function follow(k){
 rec().lastCourse=k;save()
 const j=trackState(k).activeLab
 if(Number.isInteger(j)&&seminars[k][j])return seminar(k,j)
 if(k===3){if(!rec().started)return begin();if(eligible(3))return challenge(3);return resume()}
 if(k===4&&trackState(4).simPending&&!eligible(4)){simulation=structuredClone(trackState(4).simPending);return simView()}
 return openDegree(k,true)
}
function stages(labels,active,go){
 return '<div class=pathSteps>'+labels.map((label,j)=>'<button '+(j===active?'aria-current="step" ':'')+(j<active?'onclick="'+go(j)+'"':'disabled')+'><span>'+(j<active?'✓':j+1)+'</span>'+label+'</button>').join('')+'</div>'
}
function pathway(k){
 const [n,total]=progressFor(k),all=n===total,lessons=k===3?40:degrees[k][5].length,done=k===3?Object.values(rec().done).filter(v=>v===true).length:learned(k)
 const steps=[['Clases',done+' de '+lessons],['Proyecto','Entrega práctica'],['Examen','Caso individual']]
 const stage=all?3:eligible(k)?2:(k===3?current()===8:done===lessons)?1:0
 return '<div class=pathMap>'+steps.map(([name,note],i)=>'<div class="'+(i<stage?'past':i===stage?'here':'')+'"><span>'+(i<stage?'✓':i+1)+'</span><b>'+name+'</b><small>'+note+'</small></div>').join('')+'</div>'
}
function continueBox(k){
 const [count,total]=progressFor(k),[where,label]=nextPlace(k),complete=count===total
 return '<section class=returnBox>'+cap(complete?'✓ Recorrido completado':'Seguí donde quedaste')+'<h1>'+degrees[k][0]+'</h1><p>'+(complete?'Ya podés descargar las evidencias para tu defensa. La credencial requiere revisión.':where)+'</p><div class=pace>'+meter(count,total)+'<b>'+Math.floor(100*count/total)+' %</b></div><div class=actions>'+act((complete?'Ver mi carpeta':label)+' →','follow('+k+')')+act('Ver programa',call('openDegree',k),'plain')+'</div></section>'
}
function initialCourse(k){
 const d=degrees[k],[where,label]=nextPlace(k),started=hasStarted(k)
 const list=d[5].map((id,j)=>{
 const w=trackState(k),done=w.units[id],next=where.startsWith('Clase '+(j+1)+' de ')
 return act('<span class=ordinal>'+(done?'✓':two(j+1))+'</span><span>'+units[id][0]+(seminarIndex(k,id)>=0?'<small class=labTag>Incluye taller · '+workload(k).lab+' min adicionales</small>':'')+'</span><small>'+(done?'Repasar':next?'Seguir →':'→')+'</small>',call('classPage',k+','+id),'lessonRow'+(next?' currentRow':''))
 }).join('')
 compact(catalogBack()+cap(d[1]+' · '+workload(k).hours+' h estimadas · '+d[5].length+' clases, proyecto y examen')+'<h1>'+d[0]+'</h1><p>'+d[2]+'</p>'+pathway(k)+'<section class=firstMove>'+cap(started?'Tu próximo paso':'Primera clase')+'<b>'+where+'</b>'+act((label==='Descargar mi carpeta'?'Ver mi carpeta':label)+' →','follow('+k+')')+'<small>'+(started?'Podés salir y retomar desde el inicio.':d[6])+'</small></section>'+courseInfo(k)+'<h2>Tu proyecto</h2><p>'+d[3]+'</p><small>'+d[4]+'</small><details><summary>Ver introducción en video</summary>'+routeFilm(k)+'</details>'+seminarList(k)+'<h2>Programa</h2><div class=lessonList>'+list+'</div>'+act(learned(k)===d[5].length?'Abrir proyecto práctico →':'Vista previa del proyecto',call('trackProject',k),'pick')+reading(k)+faq('Cómo se completa','Resolvé las clases, validá tu archivo y entregá el proyecto. El caso final se aprueba con 4 de 5 respuestas. La carpeta queda lista para una defensa individual. El piloto todavía no recibe entregas ni emite credenciales.'))
}
function classPage(k,id,step){
 if(!degrees[k]?.[5].includes(id))return front()
 const u=units[id],w=trackState(k),d=degrees[k],j=d[5].indexOf(id)
 w.pages??={}
 if(step===undefined)step=w.units[id]?0:w.pages[id]
 if(![0,1,2].includes(step))step=0
 if(step===2&&k===0&&!w.units[id]&&!practiceOK(10+j))step=1
 rec().lastCourse=k;w.started=true;delete w.simPending;delete w.activeLab
 if(!w.units[id]){w.last=id;w.pages[id]=step}
 save()
 const go=s=>'classPage('+k+','+id+','+s+')'
 const top=act('← '+d[0],call('openDegree',k),'plain')+cap('Clase '+(j+1)+' de '+d[5].length+' · '+u[0])+stages(lessonSteps,step,go)
 let body
 if(step===2&&needsLab(k,id))return seminar(k,seminarIndex(k,id))
 if(step===0)body='<h1>'+u[1]+'</h1><p>'+u[2]+'</p>'+(k===0?'<h2>'+office[j][0]+'</h2><p>'+office[j][1]+'</p>':'')+terms()+'<article class=sourcePaper>'+cap('Ejemplo de trabajo')+'<p>'+u[3]+'</p></article>'+readings(k,id)+act('Ir a la práctica →',go(1))
 if(step===1&&k===0)body=officePractice(j,id)+(w.units[id]&&!practiceOK(10+j)?act('Repasar pregunta','classPage(0,'+id+',2)','plain'):'')
 else if(step===1)body='<h1>'+u[0]+'</h1><p>'+u[4]+'</p>'+(id===0?firstTry():'')+practiceCard(k,id)+(k===2?'<details><summary>Abrir laboratorio de compras</summary>'+automationPanel()+'</details>':id===3?act('Probar el agente →','simStart(0,true)','pick'):id===18?fileExercise(10):'')+act(needsLab(k,id)?'Abrir taller · '+workload(k).lab+' min →':'Comprobar lo aprendido →',go(2))
 if(step===2)body='<h1>'+u[5]+'</h1><p>Elegí una respuesta. Si te equivocás, podés corregirla.</p><div id=answers>'+shuffled([0,1,2]).map(x=>act(u[6+x],'markUnit('+k+','+id+','+x+',this)','pick')).join('')+'</div><section id=unitResult role=status></section>'
 compact(top+body+ (step?act('← '+(step===1?'Volver a la explicación':'Volver a practicar'),go(step-1),'plain'):'')+leaveButton())
}
function markUnit(k,id,x,btn){
 const result=el('unitResult'),w=trackState(k),u=units[id]
 if(k===0&&!w.units[id]&&!practiceOK(10+degrees[0][5].indexOf(id)))return classPage(0,id,1)
 if(needsLab(k,id))return seminar(k,seminarIndex(k,id))
 if(x!==0){btn.disabled=true;result.innerHTML='<div class=note><b>Revisá el criterio</b><p>'+u[9]+'</p>Volvé a elegir.</div>'}
 else{
 w.units[id]=true;record()
 const [where,label]=nextPlace(k)
 el('answers').hidden=true
 result.innerHTML='<div class=success><b>✓ Clase completada</b><p>'+u[9]+'</p></div>'+meter(learned(k),degrees[k][5].length)+'<p>'+where+'</p>'+act(learned(k)<degrees[k][5].length?'Siguiente clase →':label+' →','follow('+k+')')+act('Ver mi avance','openDegree('+k+')','plain')
 }
 result.scrollIntoView({block:'nearest'})
}
function projectNav(k,j){
 const steps=projectStages(k),step=steps[j],w=trackState(k)
 if(!step||step==='Entrega')return ''
 const ready=projectReady(k,step)
 const remaining=step==='Simular'?'Probá el límite de USD '+[100,80].filter(x=>!w.runs?.[x]).join(' y USD '):step==='Investigar'?'Resolvé los tres casos.':step==='Archivo'?'Comprobá el archivo para continuar.':'Revisá cada decisión hasta resolver las tres.'
 return ready?act('Continuar · '+steps[j+1].toLowerCase()+' →','trackProject('+k+','+(j+1)+')'):'<p class=stepTip>'+remaining+'</p>'
}
function refreshProject(k){
 const box=el('projectNext')
 if(box)box.innerHTML=projectNav(k,trackState(k).projectPage)
}
function trackProject(k,j){
 const w=trackState(k),d=degrees[k],p=projectInfo[k],steps=projectStages(k)
 if(learned(k)!==d[5].length){
 return compact(act('← Programa',call('openDegree',k),'plain')+cap('Vista previa · Proyecto')+'<h1>'+p[0]+'</h1><p>'+d[3]+'</p><article class=sourcePaper>'+p[1]+'</article><h2>Cómo llegar al proyecto</h2><p>Te quedan '+(d[5].length-learned(k))+' clases. Al terminarlas vas a poder resolver el proyecto paso a paso y rendir el examen.</p>'+act(nextPlace(k)[1]+' →',call('follow',k)))
 }
 if(!Number.isInteger(j)||j<0||j>pendingProject(k))j=pendingProject(k)
 rec().lastCourse=k;delete w.simPending;w.projectStarted=true;w.projectPage=j;save()
 if(w.assessment?.score>=4&&eligible(k))return compact(act('← Programa',call('openDegree',k),'plain')+cap('Proyecto completado')+'<h1>'+p[0]+'</h1><p style="white-space:pre-wrap">'+esc(w.memo)+'</p>'+act('Ver mi carpeta →',call('challenge',k))+act('Exportar proyecto y evidencias',call('trackDownload',k),'pick')+faq('Mis decisiones',esc(reviewLog(k)).replaceAll('\n','<br>')))
 const step=steps[j],go=n=>'trackProject('+k+','+n+')'
 const top=act('← '+d[0],call('openDegree',k),'plain')+cap('Proyecto · Paso '+(j+1)+' de '+steps.length)+'<h1>'+p[0]+'</h1>'+stages(steps,j,go)
 let body=''
 if(step==='Simular')body='<p>Ejecutá el mismo lote dos veces. Primero usá el límite de USD 100 y después USD 80.</p>'+automationPanel()
 if(step==='Investigar')body='<p>Investigá cada pago. Cuando termines los tres casos, seguí con el archivo de garantías.</p>'+scenarios.map((s,i)=>act(s+(w.traces?.[i]?' ✓':' →'),call('simStart',i),'pick')).join('')
 if(step==='Archivo')body=toolLab(k)
 if(step==='Decisiones')body=(k===0||k===1?'<article class=sourcePaper>'+cap('Fuente original')+p[1]+'</article>':'')+reviewBox(k)
 if(step==='Entrega')body=deliveryForm(k,w,p)
 compact(top+body+'<div id=projectNext aria-live=polite>'+projectNav(k,j)+'</div>'+(j>0?act('← Volver a '+steps[j-1].toLowerCase(),go(j-1),'plain'):'')+act('Exportar proyecto y evidencias',call('trackDownload',k),'plain'))
}
function preserveStep(k,id,value){
 const w=trackState(k);w.activity??={};w.activity[id]=value;save()
}
function leaveButton(){return act('Pausar y volver al inicio','front()','plain')}
