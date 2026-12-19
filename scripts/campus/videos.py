from pathlib import Path
import json,subprocess
s=Path('agentfilm.py').read_text()
scenes=[
[
['01 / La tarea','Reunión del equipo','¿Qué acordamos hoy?','Sol propone abrir el lunes.','Teo confirma el informe para el viernes.','La apertura sigue en discusión.','Tu jefa pide un acta de la reunión. Vas a usar la IA para extraer compromisos. Primero separá qué se propuso de lo que alguien aceptó hacer.'],
['02 / Tu pedido','Vos','Extraé los acuerdos','Pegá el texto ficticio en el chat.','Pedí responsable, fecha, tarea y cita.','Si un dato falta, escribí pendiente.','Un pedido concreto hace visible la información que falta. Pedí además una segunda lista para las ideas que todavía están en discusión.'],
['03 / Comprobación','Borrador con error','Sol abrirá el lunes.','Buscá el verbo original.','Proponer ≠ confirmar','Falta una decisión sobre la apertura.','Este borrador convirtió una propuesta en una promesa. Volvé al chat, señalá el verbo y pedí separar el estado de cada tarea.'],
['04 / Resultado','Entrega','Un solo compromiso','Teo · Informe · Viernes','Apertura · Pendiente de decisión','Próximo paso · Validar con el equipo','Ahora tenés un acta con evidencia. Antes de enviarla, verificá destinatarios y preguntá quién decidirá la fecha de apertura.']],
[
['01 / La pregunta','Informe semanal','¿Qué porcentaje resolvimos?','Mesa A     9 de 10','Mesa B     50 de 100','Dos equipos de tamaños distintos.','Pedile al asistente que conserve los conteos de cada mesa. Los porcentajes aislados pueden ocultar cuántos pedidos recibió cada equipo.'],
['02 / El error','Respuesta ilustrativa','¿Un 70 % de resolución?','Mesa A     90 %','Mesa B     50 %','Promedio de porcentajes     70 %','Este cálculo le da el mismo peso a las dos mesas aunque una recibió diez veces más pedidos. Pedí que cambie la unidad de análisis a cada ticket.'],
['03 / Verificación','En tu planilla','59 resueltos de 110','Sumá los resueltos de ambos equipos.','Sumá el total de pedidos.','Dividí una suma por la otra.','Los dos equipos resolvieron cincuenta y nueve tickets. Al dividir por los ciento diez recibidos, la tasa global es aproximadamente cincuenta y tres coma sesenta y cuatro por ciento.'],
['04 / Entrega','Informe para dirección','53,64 % de los tickets','Mostrá el total y el desglose.','Identificá lo que falta investigar.','¿La dificultad era comparable?','La diferencia entre mesas no demuestra por sí sola quién trabaja mejor. Pedí información sobre la complejidad de los casos antes de sacar conclusiones.']],
[
['01 / Disparador','Prueba en n8n','Llega una solicitud','R1 · Necesito USD 80 para insumos.','Manual Trigger → Datos de prueba','Todavía no conectes el correo de trabajo.','Un disparador inicia el flujo. En la práctica usás un botón manual para ensayar con solicitudes inventadas sin correr el riesgo de mandar un correo real.'],
['02 / Extracción','Modelo de lenguaje','Convertí texto en campos','ID original    R1','Monto    80       Moneda    USD','Si no hay monto, guardá null.','El modelo interpreta texto libre y propone una estructura. La plantilla trae resultados simulados para que puedas probar las reglas sin conectar ninguna cuenta.'],
['03 / Condiciones','Reglas del programa','¿Está completo?','Monto válido y moneda admitida','¿Ya vimos esta solicitud?','¿Está dentro del límite?','Revisá primero si el dato existe. Después buscá duplicados y comprobá el límite. Una excepción pasa a una persona, incluso si el modelo considera que debería aprobarse.'],
['04 / La salida','Control humano','Un borrador para revisar','R1 · USD 80 · Borrador','R1 repetida · Copia omitida','R2 sin importe · Revisar','Conciliá las tres entradas con las tres decisiones. Ninguna genera pagos. En producción necesitás guardar el estado entre ejecuciones y controlar quién puede aprobar.']]]
for j,a in enumerate(scenes):
 p=Path('v'+str(j)+'.py')
 p.write_text(s[:s.index('scenes=')]+'scenes='+repr(a)+'\n'+s[s.index('json.dump'):].replace('agentes','ruta'+str(j)).replace('agentfilm.json','ruta'+str(j)+'.json'))
 subprocess.run(['python',str(p)],check=True)
