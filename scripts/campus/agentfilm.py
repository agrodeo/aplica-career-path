from produce import *
scenes=[
('01 / El objetivo','Equipo de cobranzas','¿Hay que reclamar la factura 41?','Documento · Vencida ayer','El cliente dice que ya pagó.','Necesitás comprobarlo antes de escribirle.','Un chat puede redactar un reclamo convincente sin conocer el banco. Para investigar el pago, la aplicación necesita acceso autorizado a registros concretos.'),
('02 / El modelo','Entrada al modelo','Objetivo + contexto + herramientas','Instrucción del sistema','Podés leer facturas y buscar depósitos.','No podés enviar mensajes ni mover dinero.','El modelo recibe la tarea y una lista de funciones. En cada vuelta puede proponer una de ellas o devolver una respuesta. El programa controla qué está permitido.'),
('03 / La llamada','Solicitud del modelo','leerFactura(41)','La aplicación valida la solicitud','¿La herramienta está habilitada?','¿El usuario puede consultar esta factura?','El modelo propone un nombre y un argumento. La aplicación comprueba los permisos y ejecuta la consulta. Escribir la palabra pagada en el chat no cambia ningún registro.'),
('04 / La observación','Resultado de la herramienta','Factura 41 · Cliente Norte','Importe pendiente en el registro','USD 500 · Referencia N41','La ficha no incorpora los depósitos de hoy.','Este resultado vuelve al contexto. Ahora el sistema conoce la referencia que necesita para buscar el depósito. La información cambia cuál es la mejor acción siguiente.'),
('05 / El segundo paso','Solicitud del modelo','buscarDeposito("N41")','Respuesta del banco ficticio','Referencia N41 · USD 300 acreditados','Una sola coincidencia.','Si siempre conociéramos los pasos podríamos programar una secuencia fija. En un agente el modelo puede elegir otra herramienta según lo que acaba de encontrar.'),
('06 / La verificación','Cálculo de la aplicación','USD 500 − USD 300 = USD 200','La coincidencia es parcial','La factura no está totalmente saldada.','¿Podría haber otro pago sin referencia?','La cuenta la hace una función. El saldo es provisional porque puede faltar un pago todavía sin identificar. No corresponde reclamar los quinientos originales.'),
('07 / El límite','Decisión bajo supervisión','Detener y pedir revisión','El sistema conserva la evidencia','Factura 41  ·  Depósito N41  ·  USD 200','No se enviaron mensajes.','Si la evidencia es incompleta, el agente puede derivar el caso a una persona. El programa también debe detenerlo si agota su límite de pasos o pierde acceso al banco.'),
('08 / Tu turno','Prueba del sistema','¿Y si cambia el depósito?','Probá tres casos en el simulador','Un pago total, uno parcial y un error de red.','Comprobá la acción y la evidencia registrada.','Para evaluar al agente revisá qué hizo y con qué pruebas. Una respuesta amable que reclama una factura pagada es un error. Ahora elegí las acciones y observá el resultado.')]
json.dump(scenes,open('agentfilm.json','w'),ensure_ascii=False)
proc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','960x540','-r','12','-i','-','-c:v','libx264','-threads','3','-preset','veryfast','-crf','23','-pix_fmt','yuv420p','-movflags','+faststart','agentes.mp4'],stdin=subprocess.PIPE)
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
 if j==0:im.save('agentes.jpg',quality=90)
 for _ in range(12*15-33):proc.stdin.write(raw)
proc.stdin.close();assert proc.wait()==0
