from produce import *
scenes=[
('01 / Prepará la consulta','En Aplica','¿Qué plan conviene?','Documento de Norte','Base mensual $40 · Alta única $60','12 licencias activas · $3 por licencia','Antes de abrir el chat, decidí qué querés saber. ¿Cuánto vas a pagar todos los meses o cuánto cuesta empezar? Son dos preguntas distintas.'),
('02 / Elegí la herramienta','En tu navegador','Abrí un chat nuevo','Mensaje nuevo','Pegá solo los datos del ejercicio','Usá una pestaña para el chat y otra para Aplica','Abrí ChatGPT o tu asistente habitual. Un chat nuevo evita arrastrar supuestos de otra tarea. En el trabajo, usá solo herramientas autorizadas.'),
('03 / Dale contexto','Vos','¿Cuánto cuesta el plan?','Tu primer mensaje','Base $40 al mes y $3 por licencia.','Somos 12. El alta única cuesta $60.','Pegá el texto del correo en el cuadro del chat. El signo de pregunta por sí solo no aclara si te interesa el primer pago o el gasto mensual.'),
('04 / Revisá la respuesta','Asistente · Ejemplo','El plan cuesta $136.','Cálculo propuesto','$40 + 12 × $3 + $60 = $136','¿Qué período representa ese importe?','Este es un ejemplo de cómo podría contestar el asistente. Sumó bien. Pero si usás ese número para presupuestar todos los meses, vas a contar el alta doce veces.'),
('05 / Corregí el encargo','Vos','Separá los dos períodos.','Segundo mensaje','Mostrá el primer pago y la cuota habitual.','Citá la frase que justifica la diferencia.','En la misma conversación pedí dos importes separados y una cita del correo. Así podés revisar si interpretó la condición que cambia el resultado.'),
('06 / Buscá evidencia','Asistente · Ejemplo','«El alta única cuesta $60»','Respuesta revisada','Cuota habitual     $40 + 12 × $3 = $76','Primer pago         $76 + $60 = $136','Buscá esas palabras en el documento original. El modelo también puede inventar citas. La palabra única es la que explica por qué el segundo mes cuesta menos.'),
('07 / Verificá fuera del chat','En tu planilla','Comprobá la fórmula','A2 = 40     B2 = 12     C2 = 3','En D2 escribí =A2+B2*C2','Cambiá B2 de 12 a 13. ¿Qué varía?','El resultado inicial es setenta y seis. Una licencia extra sube la cuota a setenta y nueve. Si la celda no cambia, revisá si copiaste un número en vez de la fórmula.'),
('08 / Tu turno','En Aplica','Traé tu respuesta','Usá el mensaje del taller','Copiá las líneas A, B, C, TOTAL y CITA.','Pegalas en el aula y comprobá el resultado.','Debajo del video vas a encontrar el mensaje listo para editar. Mandalo en el chat. Volvé con la respuesta y, si hay diferencias, probá la corrección en el mismo hilo.')]
json.dump(scenes,open('scenes.json','w'),ensure_ascii=False)
proc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','960x540','-r','12','-i','-','-c:v','libx264','-threads','3','-preset','veryfast','-crf','23','-pix_fmt','yuv420p','-movflags','+faststart','primer-chat.mp4'],stdin=subprocess.PIPE)
for j,(tag,role,headline,tit,l1,l2,body) in enumerate(scenes):
 for frame in range(33):
  im=Image.new('RGB',(960,540),'#f4f0fc');d=ImageDraw.Draw(im)
  def put(x,y,s,n,col='#252139',b=True,width=830):
   while font(n,b).getlength(s)>width:n-=1
   d.text((x,y),s,font=font(n,b),fill=col,anchor='lm')
  put(36,40,'aplica.',30,'#6142cf');put(190,42,tag,21);put(753,42,'DEMOSTRACIÓN',16,'#6142cf')
  x=99 if j in (2,4) else 35
  d.rounded_rectangle((x,84,x+824,341),19,'white')
  put(x+28,119,role,20,'#6142cf')
  put(x+28,169,headline[:max(1,int((frame+1)/14*len(headline)))],37,width=770)
  put(x+28,225,tit,20,'#236c61')
  for h,line in enumerate([l1,l2]):
   if frame>=10+h*8:put(x+28,264+h*40,line[:max(1,int((1+frame-10-h*8)/14*len(line)))],25,b=False,width=770)
  d.rectangle((0,365,960,540),'#241d42')
  lines=['']
  for word in body.split():
   if font(26,False).getlength(lines[-1]+' '+word)>874:lines.append('')
   lines[-1]=(lines[-1]+' '+word).strip()
  for h,line in enumerate(lines):put(40,451+35*h-17.5*(len(lines)-1),line,26,'white',False,874)
  assert len(lines)<=4
  raw=im.tobytes();proc.stdin.write(raw)
 if j==0:im.save('primer-chat.jpg',quality=90)
 for _ in range(12*15-33):proc.stdin.write(raw)
proc.stdin.close();assert proc.wait()==0
