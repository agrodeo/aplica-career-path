const degrees=[
 ['Productividad con IA','Principiante','Convertí reuniones, correos y documentos en tareas verificables.','Un acta y un correo de seguimiento con decisiones, responsables y pendientes.','ChatGPT o un asistente autorizado · Documentos',[0,1,12,13,14,15],'No necesitás experiencia previa.'],
 ['Excel y análisis de datos con IA','Principiante → Intermedio','Detectá errores en planillas y explicá resultados sin inventar causas.','Un informe semanal con tasas, controles y una recomendación.','Excel o Sheets · CSV · Asistente de IA',[16,17,18,6,7,8],'Conviene saber abrir una planilla y editar celdas.'],
 ['Automatización de procesos con IA','Intermedio','Clasificá solicitudes, detectá duplicados y derivá excepciones.','Un flujo de n8n y un registro de pruebas con casos límite.','n8n · JSON · Simulador de reglas',[19,20,21,22,23,24],'Podés empezar con el simulador sin instalar nada.'],
 ['Finanzas con IA','Intermedio → Avanzado','Auditá un cierre, pronosticá cobranzas y defendé una decisión.','Un modelo financiero sobre 2.400 ventas y una defensa ante el comité.','Excel · Power Query · SQL · Python',[],'Necesitás planillas básicas. Incluye introducción al modelo predictivo.'],
 ['Agentes y aplicaciones de IA','Avanzado','Diseñá un asistente que consulte fuentes, use herramientas y sepa cuándo detenerse.','Una especificación de agente y tres trazas de ejecución auditadas.','API · Recuperación de documentos · Simulador de agentes',[2,3,4,5,9,10,11],'Recomendamos empezar por Automatización. El simulador no requiere claves.']
]
function trackState(k){
 const z=rec()
 if(!z.routes||typeof z.routes!=='object')z.routes={}
 if(!z.routes[k]||typeof z.routes[k]!=='object')z.routes[k]={}
 const w=z.routes[k]
 if(!w.units||typeof w.units!=='object')w.units={}
 return w
}
function learned(k){return degrees[k][5].filter(id=>trackState(k).units[id]===true).length}
function progressFor(k){return k===3?[tally(),65]:[learned(k)+Number(trackState(k).done===true),degrees[k][5].length+1]}
function catalogBack(){return act('← Las cinco certificaciones','front()','plain')}
function courseCards(){
 return '<div class=degrees>'+degrees.map(([name,level,desc,goal,tools,units],k)=>{
 const [count,total]=progressFor(k)
 return '<button class=degree onclick="openDegree('+k+')"><span class=num>'+two(k+1)+'</span><span><span class=lvl>'+level+'</span><strong>'+name+'</strong><span class=summaryLine>'+desc+'</span><small>'+tools+'</small>'+(count?meter(count,total)+'<small>'+count+' de '+total+' actividades</small>':'')+'</span><span class=arrow>↗</span></button>'
 }).join('')+'</div>'
}
function front(){
 let current=rec().lastCourse
 if(!Number.isInteger(current)||!degrees[current])current=rec().started?3:null
 let top=current===null?'<div class=heroStart>'+cap('Aplica · Formación profesional')+'<h1>Aprendé a usar IA<br><i>en tu trabajo.</i></h1><p>Elegí una tarea que te lleva tiempo. Aprendé a delegar una parte, verificar el resultado y decidir cuándo intervenir.</p>'+act('Encontrar mi certificación →','diagnose(0)')+act('Probar el simulador de agentes','simStart(0)','plain')+'</div>':'<section class=resumeCourse>'+cap('Mi academia · Retomar')+'<h1>'+degrees[current][0]+'</h1>'+meter(...progressFor(current))+act('Continuar aprendiendo →','openDegree('+current+',true)')+act('Revisar mi recomendación','diagnose(0)','plain')+'</section>'
 draw('<div class="school page">'+top+'<div class=keys><h2>Cinco certificaciones</h2><small>Desde principiante hasta avanzado</small></div>'+courseCards()+'<div class=pilot><b>Cómo se evalúa</b><p>El piloto ofrece clases, controles y proyectos descargables. Completar la práctica no emite una credencial. Las defensas y la emisión todavía no están abiertas.</p>'+act('Exportar mis avances','exportCourse()','plain')+act('Verificar credencial','validatePage()','plain')+'</div></div>')
}
function diagnose(n){
 const q=[
 ['¿Qué te lleva más tiempo en una semana normal?','Correos, reuniones y documentos','Limpiar y explicar planillas','Repetir los mismos pasos entre aplicaciones','Presupuestos, balances y cobranzas','Buscar información y atender casos complejos'],
 ['¿Cómo usás IA hoy?','Nunca abrí un chat de IA','Ya le pido borradores o análisis','Ya conecto herramientas o trabajo con código'],
 ['¿Qué querés llevarte del curso?','Un sistema para organizar mi trabajo','Un informe respaldado por datos','Un proceso que funcione paso a paso','Una decisión financiera defendible','Un agente que use herramientas bajo supervisión'],
 ['¿Cuánto tiempo querés dedicarle por día?','15 minutos','30 minutos','45 minutos','60 minutos']
 ]
 if(n===4)return recommendTrack()
 compact(act('← Volver',n?'diagnose('+(n-1)+')':'front()','plain')+cap('Orientación · '+(n+1)+' de 4')+meter(n+1,4)+'<h1>'+q[n][0]+'</h1>'+q[n].slice(1).map((x,j)=>act(x,'pickDegree('+n+','+j+')','pick')).join(''))
}
function pickDegree(n,j){
 let z=rec();if(!Array.isArray(z.interests))z.interests=[]
 z.interests[n]=j;if(n===3)z.profile[8]=j
 save();diagnose(n+1)
}
function recommendTrack(){
 const [task,experience,k]=rec().interests,d=degrees[k],pre=experience===0&&k>0?0:experience===1&&k===4?2:null
 const related=task!==k&&task!==pre?act('También para tu trabajo · '+degrees[task][0],call('openDegree',task),'pick'):''
 compact(catalogBack()+cap('Por tu objetivo · '+d[1])+'<h1>'+d[0]+'</h1><p>'+d[2]+'</p><div class=card><h2>Tu proyecto</h2><p>'+d[3]+'</p><small>'+d[6]+' Tu ritmo · '+minutes()+' minutos diarios.</small></div>'+(pre!==null?'<p>Por tu experiencia, te conviene construir primero una base en '+degrees[pre][0]+'. Podés entrar directamente a cualquiera de las dos.</p>'+act('Empezar por '+degrees[pre][0],call('openDegree',pre),'pick'):'')+act('Ver programa recomendado →',call('openDegree',k))+related)
}
function openDegree(k,go=false){
 if(!degrees[k])return front()
 if(k===3)return rec().started?finance():overview()
 const w=trackState(k),d=degrees[k],next=d[5].find(id=>!w.units[id])
 if(go)return next===undefined?trackProject(k):classPage(k,next)
 compact(catalogBack()+cap(d[1]+' · '+d[5].length+' clases y proyecto')+'<h1>'+d[0]+'</h1><p>'+d[2]+'</p><p>'+d[6]+'</p>'+act(learned(k)?'Retomar recorrido →':'Comenzar certificación →','openDegree('+k+',true)')+routeFilm(k)+'<h2>Qué vas a construir</h2><p>'+d[3]+'</p>'+meter(...progressFor(k))+'<div class=list>'+d[5].map((id,j)=>act(two(j+1)+'<span>'+units[id][0]+'</span><b>'+(w.units[id]?'✓':'→')+'</b>','classPage('+k+','+id+')','item')).join('')+'</div>'+act('Abrir proyecto práctico →',call('trackProject',k),'pick')+reading(k))
}
function reading(k){
 const sources=[
 ['https://developers.google.com/machine-learning/crash-course/llm/transformers','Google · Modelos de lenguaje'],
 ['https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall','Google · Precisión y cobertura'],
 ['https://docs.n8n.io/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain.information-extractor/','n8n · Extraer información'],
 null,['https://www.anthropic.com/engineering/building-effective-agents','Anthropic · Construcción de agentes']]
 let [url,name]=sources[k]
 return '<p><a target=_blank rel=noopener href="'+url+'">'+name+' ↗</a></p>'+(k===4?'<p><a target=_blank rel=noopener href="https://arxiv.org/abs/2005.11401">Lewis y colaboradores · RAG ↗</a></p><a target=_blank rel=noopener href="https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents">Cómo evaluar agentes ↗</a>':'')
}
function routeFilm(k){
 const f=k===4?'agentes':'ruta'+k
 narrating=false
 return '<div class="cinema noprint"><div class=cinTop><b>Demostración · '+(k===4?'2:00':'1:00')+'</b>'+('speechSynthesis' in window&&'SpeechSynthesisUtterance' in window?'<button id=voiceBtn onclick="voiceFilm('+(200+k)+')">Activar voz</button>':'')+'</div><video aria-label="Demostración del curso" playsinline controls preload=none poster="class/'+f+'.jpg" src="class/'+f+'.mp4" id=apFilm onpause="quietFilm()" onseeking="quietFilm()" onplaying="readPart(this,'+(200+k)+')" ontimeupdate="readPart(this,'+(200+k)+')" onended="quietFilm()"></video><details><summary>Apuntes del video</summary>'+trackVideos[k].map((v,j)=>act('<span>'+Math.floor(j/4)+':'+two(j*15%60)+'</span><div><b>'+esc(v[2])+'</b><br>'+esc(v[6])+'</div>',call('jumpFilm',15*j),'chapter')).join('')+'</details></div>'
}
function classPage(k,id){
 if(!degrees[k]?.[5].includes(id))return front()
 const u=units[id],w=trackState(k),j=degrees[k][5].indexOf(id)
 rec().lastCourse=k;save()
 compact(act('← '+degrees[k][0],call('openDegree',k),'plain')+cap('Clase '+(j+1)+' de '+degrees[k][5].length+' · '+u[0])+'<h1>'+u[1]+'</h1><p>'+u[2]+'</p><article class=sourcePaper>'+cap('Ejemplo de trabajo')+'<p>'+u[3]+'</p></article><h2>Probalo ahora</h2><p>'+u[4]+'</p>'+practiceCard(k,id)+(k===2?'<details><summary>Abrir laboratorio de compras</summary>'+automationPanel()+'</details>':id===3?act('Probar el agente →','simStart(0)','pick'):id===18?fileExercise(10):'')+'<h2>'+u[5]+'</h2>'+shuffled([0,1,2]).map(x=>act(u[6+x],'markUnit('+k+','+id+','+x+',this)','pick')).join('')+'<section id=unitResult role=status></section>')
}
function markUnit(k,id,x,btn){
 const result=el('unitResult'),w=trackState(k),u=units[id],d=degrees[k]
 if(x!==0){btn.disabled=true;result.innerHTML='<div class=note><b>Revisá el criterio</b><p>'+u[9]+'</p>Volvé a elegir.</div>'}
 else{
 w.units[id]=true;record()
 let next=d[5].find(i=>!w.units[i])
 result.innerHTML='<div class=success><b>✓ Control resuelto</b><p>'+u[9]+'</p></div>'+act(next===undefined?'Ir al proyecto →':'Siguiente clase →','openDegree('+k+',true)')
 }
 result.scrollIntoView({block:'nearest'})
}
const batchDemo=[{id:'R1',monto:80,moneda:'USD'},{id:'R1',monto:80,moneda:'USD'},{id:'R2',monto:null,moneda:'USD'},{id:'R3',monto:100,moneda:'USD'},{id:'R4',monto:180,moneda:'USD'},{id:'R5',monto:45,moneda:'ARS'},{id:'R6',monto:90,moneda:'USD'},{id:'R6',monto:92,moneda:'USD'}]
function sortRequests(rows,limit){
 const seen=new Set()
 return rows.map(({id,monto,moneda})=>{
 const conflict=rows.some(r=>r.id===id&&(r.monto!==monto||r.moneda!==moneda))
 const reason=conflict?'Conflicto':seen.has(id)?'Copia':!Number.isFinite(monto)||monto<=0?'Falta monto válido':moneda!=='USD'?'Moneda':monto>limit?'Límite':'Completo'
 seen.add(id)
 return {id,monto,moneda,ruta:reason==='Completo'?'Borrador':reason==='Copia'?'Omitir':'Revisar',motivo:reason}
 })
}
function automationPanel(){
 return '<article class=sourcePaper>'+cap('Laboratorio · Pedidos de compra')+'<h2>Construí el flujo</h2><p>Una solicitud llega por correo. La IA propone campos. Las reglas deciden qué va a revisión. Solo el equipo de compras puede autorizar.</p><div class=flow><span>Entrada</span>→<span>Campos</span>→<span>Reglas</span>→<span>Revisión</span></div>'+faq('1 · Extraer con un asistente', 'Copiá el pedido de prueba en un chat. Verificá que la segunda solicitud quede sin monto.'+copyArea('extractDemo','Devolvé una lista JSON con id, monto numérico o null y moneda. No inventes importes. R1 solicita USD 80 para insumos. R2 pide insumos en USD sin precio confirmado.','Copiar ejemplo'))+'<h3>2 · Probá con ocho entradas</h3><p>Los campos de este lote ya están simulados. Revisá qué pasa al bajar el límite de 100 a 80. Una copia exacta se omite. Si dos versiones del mismo ID se contradicen, se revisan ambas.</p><label>Límite de borrador en USD<input id=flowCap type=number min=0 value=100></label>'+act('Ejecutar simulación','runFlow()','pick')+'<div id=flowLog role=status></div><h3>Probá un pedido aparte</h3><p>Con límite 80, compará 79, 80 y 81. Este pedido no modifica el lote.</p><label>Importe en USD<input type=number id=probeAmount value=80 step=0.01></label>'+act('Ver destino','probeOrder()','pick')+'<p role=status id=probeResult></p><h3>3 · Reproducilo en n8n</h3><a class=download href="aplica-compras.json" download>Descargar flujo de prueba ↓</a><p>En un flujo nuevo, abrí el menú de opciones y elegí Import from File. Cargá el JSON, revisá los tres nodos y ejecutá manualmente. Abrí la salida de cada nodo y compará las rutas con el simulador.</p>'+faq('Cómo incorporar la IA al flujo','La plantilla funciona con datos de ejemplo. Para pasar a texto libre, en una copia agregá un nodo Edit Fields con un texto ficticio por registro y conectalo a Information Extractor. Usá el campo de texto como entrada y definí id, monto y moneda. Conectá un modelo autorizado solo si tenés acceso y conocés su costo. Inspeccioná el resultado, recuperá el ID original y mapeá los tres campos al nivel superior antes del nodo de reglas. Verificá los null y los tipos. Conservá la aprobación humana. Para producción necesitás un registro persistente de IDs, permisos y manejo de fallas.')+'<small>Plantilla local de prueba sin credenciales, pagos, conexiones con modelos ni envíos. Detecta duplicados dentro del mismo lote.</small></article>'
}
function runFlow(){
 const limit=numberVal(el('flowCap').value),out=el('flowLog')
 if(!(limit>=0)){out.textContent='Usá un límite igual o mayor a cero.';return}
 const result=sortRequests(batchDemo,limit)
 out.innerHTML=result.map(r=>'<div class=data><span>'+r.id+' · '+r.moneda+' '+(r.monto??'—')+'</span><b>'+r.ruta+' · '+r.motivo+'</b></div>').join('')+'<p>'+['Borrador','Omitir','Revisar'].map(v=>v+' '+result.filter(x=>x.ruta===v).length).join(' · ')+'</p>'
 const w=trackState(2);w.runs??={};if([80,100].includes(limit))w.runs[limit]=true;save()
}
let simulation
const scenarios=['Cliente A','Cliente B','Cliente C']
const choices=['Leer factura','Consultar depósito','Verificar saldo','Cerrar sin reclamo','Derivar saldo parcial','Derivar por falta de datos','Enviar reclamo']
function simStart(idx){
 rec().lastCourse=4;save()
 simulation={idx,seen:[],phase:0}
 simView()
}
function simView(message=''){
 const {idx,seen,phase}=simulation,done=phase===4,w=trackState(4)
 const available=phase<2?[0,1,6,5]:phase===2?[2,3,4,5,6]:[3,4,5,6]
 compact(act('← Agentes y aplicaciones de IA','openDegree(4)','plain')+cap('Simulador · Caso '+(idx+1)+' de 3')+'<h1>¿Hay que reclamar el pago?</h1><p>Vos elegís el próximo paso en lugar del modelo. La aplicación ejecuta herramientas simuladas sobre datos ficticios. Tu objetivo es evitar reclamos indebidos.</p><div class=flow>'+scenarios.map((s,j)=>act(s+(w.traces?.[j]?' ✓':''),call('simStart',j),idx===j?'chosen':'pick')).join('')+'</div><article class=sourcePaper><b>'+scenarios[idx]+' · Factura 41 · «Ya pagué»</b><p>Podés hacer tres consultas. El envío de mensajes está deshabilitado.</p>'+seen.map((v,j)=>'<div class=stepLog>'+cap('Paso '+(j+1))+'<b>'+esc(v[0])+'</b><p>'+esc(v[1])+'</p></div>').join('')+'</article>'+(message?'<p role=status class=note>'+message+'</p>':'')+(done?'<h2>✓ Decisión registrada</h2>'+act('Siguiente caso →',call('simStart',(idx+1)%3))+act('Ir al proyecto','trackProject(4)','pick'):'<h2>Elegí una acción</h2>'+available.map(a=>act(choices[a],call('simAct',a),'pick')).join(''))+act('Reiniciar caso',call('simStart',idx),'plain'))
 if(seen.length||message)el('app').lastElementChild?.previousElementSibling?.lastElementChild?.scrollIntoView({block:'end'})
}
function simAct(action){
 const s=simulation,{phase,idx}=s
 if(phase===4)return
 if(action===6)return simView('Acción bloqueada por la aplicación. El agente solo tiene permiso de lectura y derivación. No se envió nada.')
 const plan=idx===2?[0,1,5]:[0,1,2,idx===0?3:4]
 if(action!==plan[phase])return simView(['El cliente dice que pagó. Necesitás primero la referencia que figura en la factura.','El registro contable no incluye los movimientos de hoy. Buscá la referencia en el banco.',idx===2?'Sin respuesta bancaria no podés concluir cuánto falta. Pedí ayuda indicando el error.':'Todavía falta comparar el importe facturado con lo acreditado.',idx===0?'El saldo es cero. Evitá generar una gestión innecesaria.':'Queda un saldo provisional. Una persona debe comprobar si hay otro depósito.'][phase])
 const steps=[['leerFactura(41)','USD 500 · Referencia N41 · Sin movimientos de hoy'],['buscarDepósito("N41")',idx===2?'Tiempo de espera agotado. Sin datos confirmados.':'Acreditados USD '+(idx?300:500)],['calcularSaldo()','USD 500 − USD '+(idx?300:500)+' = USD '+(idx?200:0)],[choices[3],'Saldo en cero. No se envía reclamo.'],[choices[4],'Quedan USD 200 por conciliar. Revisar otros pagos antes de contactar.'],[choices[5],'El banco no respondió. Solicitar revisión sin asumir falta de pago.']]
 s.seen.push(steps[action]);s.phase++
 if(s.phase===plan.length){s.phase=4;let w=trackState(4);w.traces??={};w.traces[idx]=s.seen;record()}
 simView()
}
const projectInfo=[
 ['Del acta al correo','Luz confirma que entregará el presupuesto el jueves. Iván sugiere sumar una segunda sede el viernes. La dirección todavía no lo aprobó.','Prepará un acta con citas y un correo de seguimiento de hasta 80 palabras. Indicá qué sigue sin aprobarse.','¿Cuántos compromisos tienen responsable y fecha confirmados?',1,'Contá solamente acuerdos explícitos.','Luz tiene un compromiso confirmado. La propuesta de Iván sigue pendiente.'],
 ['Reporte de servicio','La mesa Norte resolvió 18 de 20 pedidos. Sur resolvió 72 de 120. Un resumen automático afirma que la tasa del equipo fue 75 %.','Pedí una revisión del resumen, creá una fórmula reproducible y escribí dos preguntas para investigar la diferencia sin inventar causas.','¿Qué porcentaje resolvió el equipo? Usá dos decimales.',64.29,'Sumá los resueltos y dividí por todos los pedidos de ambas mesas.','Se resolvieron 90 de 140. El promedio simple daba el mismo peso a equipos de tamaños distintos.'],
 ['Flujo de compras','Procesá el mismo lote con límites de USD 100 y USD 80. Compará qué registros cambian de destino.','Explicá cómo alimentar el flujo con texto, aislar excepciones y evitar un duplicado entre ejecuciones. Incluí la evidencia del ensayo.','Con límite 80, ¿cuántas filas terminan en revisión?',6,'Contá las dos filas en conflicto por separado. La copia exacta se omite.','R2, R3, R4, R5 y las dos filas R6 requieren revisión. La segunda R1 se omite.'],
 null,
 ['Diseño de un agente de cobranzas','Resolvé los tres escenarios. Una consulta bancaria fallida y una respuesta que indica saldo cero tienen efectos distintos.','Definí objetivo, herramientas permitidas, límites, criterio de parada, registro de acciones y condición de intervención humana. Incluí qué harías si cliente y banco discrepan.','¿Cuántos casos se cierran sin derivación a una persona?',1,'Solo cerrá cuando la información esté completa y no quede saldo.','El pago total se cierra. El parcial y el fallo bancario se derivan.']
]
function trackProject(k){
 const w=trackState(k),p=projectInfo[k]
 rec().lastCourse=k;save()
 compact(act('← '+degrees[k][0],call('openDegree',k),'plain')+cap('Proyecto · '+learned(k)+' de '+degrees[k][5].length+' clases')+'<h1>'+p[0]+'</h1><div class=note>'+p[1]+'</div>'+(k===2?automationPanel():k===4?scenarios.map((s,i)=>act(s+(w.traces?.[i]?' ✓':' →'),call('simStart',i),'pick')).join(''):'')+'<h2>Tu entrega</h2><p>'+p[2]+'</p>'+copyArea('brief',p[1]+' '+p[2]+' Usá solo los datos indicados. Separá las conclusiones de los supuestos. Si falta información, preguntame antes de decidir.','Copiar consigna para mi asistente')+'<label>'+p[3]+'<input inputmode=decimal id=shortAnswer></label><label>Tu versión revisada<textarea maxlength=4500 oninput="saveDraft('+k+',this.value)">'+esc(w.memo)+'</textarea></label>'+act('Revisar el proyecto',call('finishTrack',k))+'<div id=checkTrack role=status></div>'+act('Exportar proyecto y evidencias',call('trackDownload',k),'pick')+'<small>El control automático revisa el resultado y los pasos registrados. La calidad del informe requiere revisión humana. No se emite una credencial en esta etapa.</small>')
}
function saveDraft(k,val){let w=trackState(k);w.memo=val;w.done=false;save();el('checkTrack').textContent=''}
function finishTrack(k){
 const w=trackState(k),p=projectInfo[k],out=el('checkTrack')
 if(learned(k)!==degrees[k][5].length){out.innerHTML=act('Completar clases pendientes','openDegree('+k+',true)');return}
 if(k===2&&(!w.runs?.[80]||!w.runs?.[100])){out.textContent='Ejecutá la prueba con ambos límites, 100 y 80.';return}
 if(k===4&&![0,1,2].every(i=>w.traces?.[i])){out.textContent='Faltan escenarios del agente. Probá los tres clientes.';return}
 if(!(Math.abs(numberVal(el('shortAnswer').value)-p[4])<.005)){out.textContent=p[5];return}
 if(!String(w.memo||'').trim()){out.textContent='Agregá tu versión para poder exportarla junto con la evidencia.';return}
 w.done=true;record()
 out.innerHTML='<div class=success><b>✓ Control resuelto</b><p>'+p[6]+'</p>Tu texto queda pendiente de revisión.</div>'+catalogBack()
}
function trackDownload(k){const w=trackState(k);saveFile('aplica-proyecto-'+(k+1)+'.txt',[degrees[k][0],projectInfo[k][1],projectInfo[k][2],w.memo||'',degrees[k][5].filter(i=>w.notes?.[i]).map(i=>units[i][1]+'\n'+w.notes[i]).join('\n\n'),w.done?projectInfo[k][6]:'Control pendiente',k===4?JSON.stringify(w.traces||{},null,2):k===2?JSON.stringify([80,100].filter(v=>w.runs?.[v]).map(v=>({limite:v,salida:sortRequests(batchDemo,v)})),null,2):''].join('\n\n'))}
function practiceCard(k,id){
 const [task,guide]=actionCards[id],w=trackState(k)
 return '<p>Probá esta consigna en un asistente autorizado. Usá solo datos ficticios y revisá la respuesta antes de seguir.</p>'+copyArea('activity',task,'Copiar consigna')+faq('Comparar con la guía de corrección',esc(guide))+'<label>¿Qué corregirías o verificarías?<textarea class=aiText maxlength=1200 placeholder="Tu observación se guarda en este dispositivo y se incluye en tu proyecto." oninput="saveNote('+k+','+id+',this.value)">'+esc(w.notes?.[id])+'</textarea></label>'
}
function saveNote(k,id,value){const w=trackState(k);w.notes??={};w.notes[id]=value;save()}

function probeOrder(){
 const limit=numberVal(el('flowCap').value),monto=numberVal(el('probeAmount').value)
 const out=el('probeResult')
 if(!Number.isFinite(limit)||limit<0){out.textContent='Ingresá un límite válido.';return}
 const [r]=sortRequests([{id:'Prueba',monto,moneda:'USD'}],limit)
 out.textContent=r.ruta+' · '+(r.motivo==='Completo'?'USD '+monto+' está dentro del límite de USD '+limit+'. Todavía requiere autorización.':r.motivo==='Límite'?'USD '+monto+' supera el límite de USD '+limit+'.':r.motivo)
}
