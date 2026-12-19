function caseValid(a,i){
 return i<2?Number.isFinite(numberVal(a.answers[i])):[1,2,3].includes(a.answers[i])
}
function casePosition(a){
 return Number.isInteger(a.page)&&a.page>=0&&a.page<=5?a.page:[0,1,2,3,4].find(i=>!caseValid(a,i))??5
}
function caseLabel(a,q,i){
 if(!caseValid(a,i))return 'Sin responder'
 return esc(i<2?a.answers[i]:q[a.answers[i]])
}
function setPage(k,i){
 const a=trackState(k).assessment
 if(!a||a.score!=null||!Number.isInteger(i)||i<0||i>5)return
 a.page=i;save();challenge(k)
}
function nextQuestion(k){
 const a=trackState(k).assessment,i=casePosition(a)
 if(!caseValid(a,i)){
 el('caseError').textContent=i<2?'Escribí un número sin unidades. Podés usar coma o punto para los decimales.':'Elegí una opción para continuar.'
 return
 }
 setPage(k,a.editing?5:i+1)
}
function editQuestion(k,i){
 trackState(k).assessment.editing=true;setPage(k,i)
}
function examScreen(k,a,title,context,qs){
 const pos=casePosition(a),answered=qs.filter((_,i)=>caseValid(a,i)).length
 if(a.page!==pos){a.page=pos;save()}
 const top=cap(degrees[k][0]+' · Examen final')+'<div class=examMeta><b>'+(pos===5?'Revisión':'Pregunta '+(pos+1)+' de 5')+'</b><small>Intento '+a.attempt+'</small></div>'+meter(answered,5).replace('<progress','<progress id=examProgress')
 let body
 if(pos===5){
 body='<h1>Revisá tus respuestas</h1><p>Podés cambiarlas antes de entregar. Aprobás con 4 de 5 aciertos.</p><details><summary>'+esc(title)+'</summary><p>'+esc(context)+'</p></details><div class=reviewList>'+qs.map((q,i)=>'<button onclick="editQuestion('+k+','+i+')"><span><small>'+two(i+1)+' · '+esc(q[0])+'</small><strong>'+caseLabel(a,q,i)+'</strong></span><span>Cambiar</span></button>').join('')+'</div>'+act('Entregar examen',call('gradeCase',k))
 }else{
 const q=qs[pos]
 const input=pos<2?'<label>Tu resultado<input id=caseNumber aria-label="'+esc(q[0])+'" inputmode=decimal placeholder="Solo números" value="'+esc(a.answers[pos])+'" oninput="answerCase('+k+','+pos+',this.value)"></label>':'<div class=examChoices>'+a.order[pos-2].map(j=>'<button id=c'+pos+'_'+j+' aria-pressed="'+(a.answers[pos]===j)+'" onclick="answerCase('+k+','+pos+','+j+')">'+esc(q[j])+'</button>').join('')+'</div>'
 body='<h1>'+esc(q[0])+'</h1><article class=sourcePaper><b>'+esc(title)+'</b><p>'+esc(context)+'</p></article>'+input+act(a.editing?'Volver a la revisión →':pos===4?'Revisar mis respuestas →':'Siguiente pregunta →',call('nextQuestion',k))+(pos&&!a.editing?act('← Pregunta anterior','setPage('+k+','+(pos-1)+')','plain'):'')
 }
 compact('<section class=examPage>'+top+body+'<p id=caseError role=alert></p>'+leaveButton()+'</section>')
}
function examResult(k,a,title,context,qs){
 const passed=a.score>=4
 const review=qs.map((q,i)=>'<section class=proofRow><b>'+two(i+1)+' · '+esc(q[0])+'</b><p>Tu respuesta · '+caseLabel(a,q,i)+'</p><p>'+(a.correct[i]?'✓ Correcto':'Respuesta esperada · '+esc(q[1]))+'</p><p>'+esc(q.at(-1))+'</p></section>').join('')
 const intro=cap(degrees[k][0]+' · Intento '+a.attempt)+'<h1>'+(passed?'Recorrido completado':'Repasá antes de reintentar')+'</h1><p>'+a.score+' de 5 aciertos · '+(passed?'Examen aprobado':'Para aprobar necesitás 4')+'</p>'
 const detail='<article class=sourcePaper><b>'+esc(title)+'</b><p>'+esc(context)+'</p></article>'+review
 compact(intro+(passed?defensePack(k)+'<details><summary>Ver mis respuestas y correcciones</summary>'+detail+'</details>':detail+act('Nuevo intento con otros datos','challenge('+k+',true)'))+act('Volver al programa',call('openDegree',k),'plain')+catalogBack())
}
function defensePack(k){
 const items=['Acta y correo revisados','Planilla con las fórmulas y el informe','Flujo de n8n y pruebas de los dos límites','Planilla, consultas, código y memo al comité','Especificación y registro de los tres casos']
 return '<section class=returnBox><h2>Tu trabajo final</h2><p>'+items[k]+'.</p>'+act('Descargar resumen en texto',call('downloadSummary',k))+act('Descargar carpeta de evaluación · JSON',call('downloadPack',k),'pick')+'<small>El resumen es para vos. Guardá el JSON junto a tu archivo editable para la defensa.</small></section><h2>¿Qué falta para la credencial?</h2><p>La defensa requiere que reproduzcas la solución, cambies un dato y expliques tus controles. El piloto todavía no recibe entregas ni emite certificados.</p>'+faq('Cómo se evalúa la defensa','Exactitud, evidencia, controles y defensa oral valen 25 puntos cada uno. Se requieren 80 en total y al menos 15 por criterio.')+act('Guardar copia de todo mi avance','exportCourse()','plain')
}
function downloadSummary(k){
 const w=trackState(k),a=w.assessment
 if(!eligible(k)||!(a?.score>=4))return
 const [title,context,...qs]=freshCase(k,a.v)
 const sections=['APLICA  /  '+degrees[k][0],degrees[k][1],'Recorrido completado · Examen '+a.score+'/5','Resumen personal. La credencial requiere una defensa y revisión independiente.','TALLERES',labSummary(k),'MI PROYECTO',k===3?rec().project[9]:w.memo,k===3?projectFields.map((f,i)=>f[0]+' · '+rec().project[i]).join('\n'):reviewLog(k),'EXAMEN · '+title,context,...qs.map((q,i)=>[q[0],'Mi respuesta · '+(i<2?a.answers[i]:q[a.answers[i]]),a.correct[i]?'Correcto':'Respuesta esperada · '+q[1],q.at(-1)].join('\n'))]
 saveFile('resumen-'+courseCodes[k]+'.txt',sections.join('\n\n'))
}
function courseShelf(skip){
 const ids=[0,1,2,3,4].filter(k=>k!==skip&&hasStarted(k))
 if(!ids.length)return ''
 return '<section class=myShelf><h2>'+(skip===undefined?'Mi avance':'Mis otras certificaciones')+'</h2>'+ids.map(k=>{
 const [n,max]=progressFor(k),[where,label]=nextPlace(k)
 return '<button class=shelfRow onclick="follow('+k+')"><span><strong>'+degrees[k][0]+'</strong><small>'+where+'</small></span><span class=shelfRight><b>'+Math.floor(100*n/max)+' %</b><small>'+(n===max?'Mi carpeta':'Retomar')+' →</small></span></button>'
 }).join('')+'</section>'
}
function backupPage(){
 compact(catalogBack()+cap('Mi avance')+'<h1>Cambiar de dispositivo</h1><p>En modo local, tu progreso queda en este navegador. Guardá una copia antes de borrar sus datos o de seguir en otro dispositivo.</p><section class=card><h2>1. Guardá el avance actual</h2><p>El archivo incluye las cinco rutas, tus notas y los borradores guardados. Conservá la copia en privado.</p>'+act('Descargar aplica-avance.json','exportCourse()')+'</section><section class=card><h2>2. Abrí la copia en el otro dispositivo</h2><p>Entrá en Aplica desde el otro navegador y elegí esta misma opción. Usá tu archivo de avance personal. La carpeta de defensa se usa solo para la evaluación.</p><label>Elegir mi copia<input type=file accept=".json,application/json" onchange="restore(this)"></label><p id=feedback role=status></p></section>')
}
