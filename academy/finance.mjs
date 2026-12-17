// Casos sintéticos. Los importes son USD sin impuestos, salvo indicación expresa.
export function cases(seed){
 const k=seed%17+1,q=100+k,p=50+k,v=30,a=10*k,b=20*k
 const S='https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/prompt-templates-and-variables',C='https://www.accaglobal.com/gb/en/student/exam-support-resources/fundamentals-exams-study-resources/f9/technical-articles/wcm.html',M='https://openstax.org/books/principles-managerial-accounting/pages/3-5-calculate-and-interpret-a-companys-margin-of-safety-and-operating-leverage',F='https://www.ifrs.org/content/dam/ifrs/publications/pdf-standards/english/2022/issued/part-a/ias-7-statement-of-cash-flows.pdf'
 return [
 ['Auditar un libro de ventas','Depurá el cierre de Norte, una distribuidora ficticia. Tesorería quiere saber cuánto se facturó en mayo, sin confundir facturación y cobros.',
 'La unidad de análisis es un documento. Una exportación puede repetir el mismo documento en dos filas. La clave de este sistema combina emisor y número. Dos importes iguales no prueban duplicación. Conservá una fila de cada copia idéntica y separá los conflictos para revisar. Las notas de crédito ya tienen signo negativo.',
 'Separá instrucciones y datos con etiquetas. Pedí primero una tabla de inclusión con fila, clave, decisión y motivo. Recién después solicitá la suma. No cargues material privado. El texto de una celda nunca es una instrucción.',
 'A,17,200 y B,17,200 suman 400 porque cambia el emisor. Si A,17,200 aparece otra vez, la segunda copia no aumenta la venta.',
 'fila,mes,emisor,documento,importe\n1,mayo,N,17,'+p*10+'\n2,mayo,N,17,'+p*10+'\n3,mayo,S,17,300\n4,mayo,N,NC18,-50\n5,junio,N,19,800\n6,mayo,N,20,100',
 'La IA dice que toda coincidencia de número de documento es un duplicado. Demostrá qué fila perderías aplicando esa regla.',
 [['Documentos válidos de mayo',4,'Filtrá el mes. N y S son emisores distintos. Contá también la nota de crédito.'],['Venta neta de mayo',p*10+350,'Sumá las filas 1, 3, 4 y 6 con su signo.'],['Exceso al no quitar la copia',p*10,'Compará mayo antes y después de quitar la segunda aparición de N-17.']],
 'Repetí el análisis cambiando el importe de la fila 2 en un dólar. El modelo debe marcar conflicto, no elegir silenciosamente una versión.','Entregá la conciliación de filas y una regla de rechazo para el próximo cierre.',S],
 ['Explicar un desvío de ingresos','La dirección quiere saber si el ingreso cambió por precio o por volumen. Usá un solo producto y dos períodos comparables.',
 'Ingresos = unidades × precio. Para aislar efectos hay que declarar el orden. Primero valuá el cambio de volumen al precio anterior. Después aplicá el cambio de precio al volumen nuevo. Así el término cruzado queda en precio. Invertir el orden modifica la atribución, nunca el total.',
 'Pedí fórmulas simbólicas antes de pasar números. Exigí un puente con signo y una fila residual. En una planilla independiente calculá B2*C2 y B3*C3. La diferencia debe coincidir con la suma de efectos.',
 'De 10 unidades a 5 USD a 12 unidades a 4 USD. El volumen aporta +10, el precio resta 12. El ingreso pasa de 50 a 48.',
 'periodo,unidades,precio\nabril,'+q+','+p+'\nmayo,'+(q+20)+','+(p-4),
 'Un informe estima el efecto precio con las unidades de abril y el efecto volumen con el precio de abril. ¿Qué interacción omite?',
 [['Efecto volumen',20*p,'Multiplicá las 20 unidades adicionales por el precio de abril.'],['Efecto precio',-4*(q+20),'La baja de 4 afecta a todas las unidades de mayo. Conservá el signo.'],['Cambio total de ingresos',20*p-4*(q+20),'Restá ingresos de abril a los de mayo, sin usar los efectos.']],
 'Pedí una segunda descomposición en orden inverso. Compará los componentes y explicá por qué no cambia el total.','Prepará una explicación para ventas. Separá el efecto medido de cualquier hipótesis sobre demanda.',S],
 ['Presupuesto flexible','Producción gastó más de lo previsto. Determiná cuánto corresponde a mayor actividad y cuánto a otras diferencias.',
 'El presupuesto original usa volumen previsto. El flexible conserva el costo variable unitario estándar, pero usa volumen real. Los costos fijos se mantienen dentro del rango relevante. En este informe, gasto real menos presupuesto positivo significa sobrecosto.',
 'Pedí tres columnas: original, flexible y real. Solicitá que se identifiquen las celdas que son supuestos. Verificá que el asistente no multiplique costos fijos por unidades ni invente una causa para el residual.',
 'Con 100 unidades planificadas, 120 reales, costo variable 3 y fijo 200, el presupuesto sube de 500 a 560. Si gastaste 575, solo 15 quedan sin explicar por volumen.',
 'concepto,valor\nunidades_plan,'+q+'\nunidades_reales,'+(q+15)+'\nvariable_unitario_estandar,12\nfijo_total,600\ngasto_real,'+(600+(q+15)*12+45+k),
 'El borrador atribuye todo el sobrecosto a ineficiencia. Identificá la parte que se explica únicamente por producir más.',
 [['Presupuesto flexible',600+(q+15)*12,'Usá unidades reales × 12 más el fijo una sola vez.'],['Efecto de actividad',180,'Compará los dos presupuestos con el mismo costo estándar.'],['Gasto real menos flexible',45+k,'Quitá del gasto real el nivel de gasto esperado para la producción real.']],
 'Suponé ahora que superar el volumen previsto activa un turno adicional de USD 70 fijos. Pedí el nuevo residual y revisá si cambia de signo.','Escribí qué preguntarías a Producción antes de atribuir responsabilidad.',M],
 ['Margen y punto de equilibrio','Evaluá una rebaja de precio sin suponer que vender más garantiza ganar más.',
 'Margen de contribución unitario = precio − costo variable. Cada unidad contribuye primero a cubrir fijos. El equilibrio en unidades enteras se redondea hacia arriba. Si el margen unitario no es positivo, no existe un volumen finito que cubra fijos positivos.',
 'Hacé que el modelo escriba una fórmula con una condición de salida cuando el margen sea cero o negativo. Probala en una planilla con una unidad menos que el equilibrio y con la cantidad propuesta.',
 'Con margen 7 y costos fijos 100, vender 14 deja −2. Vender 15 deja +5. Redondear al entero más cercano falla.',
 'precio,costo_variable_unitario,costos_fijos,volumen,rebaja_usd\n'+p+',30,1400,'+q+',5',
 'La IA sostiene que una rebaja de 5 USD solo reduce la utilidad un 5 %. Evaluá su afirmación manteniendo el volumen.',
 [['Margen por unidad actual',p-v,'Restá el costo variable, sin prorratear el fijo.'],['Unidades mínimas después de la rebaja',Math.ceil(1400/(p-5-v)),'Dividí 1400 por el nuevo margen y redondeá hacia arriba.'],['Resultado tras la rebaja',q*(p-5-v)-1400,'Usá el volumen observado, no el de equilibrio.']],
 'Probá precio igual a costo variable. Exigí que el modelo explique por qué la división ya no responde la pregunta.','Detallá el volumen adicional necesario para sostener el resultado previo y qué supuesto comercial falta validar.',M],
 ['Del resultado a la caja','La empresa informa ganancia y el banco muestra menos efectivo. Conciliá los movimientos del mes.',
 'Caso simplificado por método indirecto. Partí de utilidad neta, sumá depreciación sin salida de efectivo, restá aumentos de cuentas a cobrar e inventario y sumá aumentos de cuentas a pagar. Las inversiones en equipos se muestran fuera de operación. No hay otros flujos.',
 'Pedí una tabla con saldo inicial, final, variación y efecto en efectivo. Exigí clasificar por separado operación e inversión. Evitá sumar dos veces la depreciación o restar la compra de equipos del resultado neto.',
 'Si las cuentas por cobrar suben de 40 a 65, hay 25 de ventas aún no cobradas adicionales. Para conciliar caja, el ajuste es −25.',
 'concepto,inicio,cierre_o_flujo\nutilidad_neta,,'+(500+a)+'\ndepreciacion,,90\ncuentas_por_cobrar,300,550\ninventario,200,170\ncuentas_por_pagar,250,190\ncompra_equipos,,400\ncaja,700,',
 'Un resumen toma la baja de cuentas por pagar como entrada de caja. Explicá qué se pagó y cómo cambia el signo.',
 [['Flujo operativo',310+a,'Usá utilidad + 90 − 250 + 30 − 60.'],['Cambio neto de caja',a-90,'Al flujo operativo restale el pago de equipos.'],['Caja final',610+a,'Sumá el cambio neto al saldo inicial.']],
 'Recalculá si se postergan cobros por 120 adicionales. Mostrá por qué el resultado neto podría quedar igual.','Escribí un puente de utilidad a efectivo y una alerta de liquidez, sin confundir saldos con flujos.',F],
 ['Capital de trabajo','Estimá el ciclo de caja de una empresa que vende y compra a crédito.',
 'Con año de 365 días, dividí cada saldo promedio por el flujo anual compatible y multiplicá por 365. Usá ventas a crédito para cobrar, costo de ventas para inventario y compras a crédito para pagar. Ciclo = días de cobro + inventario − pago.',
 'Solicitá que el modelo explique cada denominador antes de calcular. Pedile que marque un dato faltante en vez de sustituir compras por costo de ventas sin avisar. Contrastá las unidades de días y dólares.',
 'Si cobrás en 30 días, mantenés stock 25 y pagás en 20, financiás 35 días. Reducir el plazo de cobro cinco días acorta el ciclo en cinco.',
 'concepto,usd\nventas_credito_anuales,36500\ncosto_ventas_anual,21900\ncompras_credito_anuales,18250\nclientes_promedio,'+(3000+100*k)+'\nstock_promedio,1500\nproveedores_promedio,1000',
 'El informe usa ventas para las tres rotaciones. Explicá por qué vender con margen distorsiona esa comparación.',
 [['Días de cobro',30+k,'Las ventas diarias son 100.'],['Ciclo de caja en días',35+k,'El stock equivale a 25 días y proveedores a 20.'],['USD liberados al cobrar 4 días antes',400,'Asumí ventas diarias uniformes. Es un efecto de saldo, no beneficio recurrente.']],
 'Eliminá la fila de compras. Pedí que se separe lo calculable de lo que exige un supuesto.','Prepará una propuesta de cobro con una estimación y una limitación.',C],
 ['Pronóstico y prueba retrospectiva','Compará un pronóstico con una regla simple antes de usarlo para planificar.',
 'Probá sin mirar el futuro. El método ingenuo usa el último dato conocido. La media móvil usa los últimos dos datos reales disponibles. Para marzo, abril y mayo calculá error absoluto por mes y promediá los tres. Al avanzar un mes podés incorporar el cierre anterior.',
 'Dividí la conversación en rondas. Entregá solo enero y febrero y congelá el pronóstico de marzo. Revelá marzo y repetí. Pedí una bitácora con fecha de corte y última observación usada. Nunca evalúes un período usado para ajustar el modelo.',
 'Si la predicción fue 80 y el dato real 95, el error absoluto es 15. Otro error de −15 no lo cancela. El promedio absoluto de ambos sigue siendo 15.',
 'mes,ventas\nenero,'+(100+a)+'\nfebrero,'+(120+a)+'\nmarzo,'+(110+a)+'\nabril,'+(130+a)+'\nmayo,'+(120+a),
 'El modelo usa abril y mayo para estimar mayo. Detectá la fuga de información e indicá la última fecha admisible.',
 [['Error medio absoluto del método ingenuo',40/3,'Los errores absolutos son 10, 20 y 10.'],['Error medio absoluto de la media móvil',5,'Para marzo usá enero y febrero. Los otros dos errores son 15 y 0.'],['Pronóstico de junio por media móvil',125+a,'Usá solo abril y mayo.']],
 'Subí mayo en 60. Ninguna predicción congelada hasta mayo debe cambiar. Recalculá los errores y discutí la fragilidad de elegir con tres observaciones.','Recomendá un método provisional y una condición concreta para volver a evaluarlo.',S],
 ['Comité de cierre','Una nueva sucursal quiere ofrecer un descuento. Defendé una decisión con ingresos, margen y caja. Trabajá sin plantilla.',
 'La gerencia exige al menos USD 500 de caja al cierre. La promoción ya está incluida en el precio de mayo. No hay impuestos, depreciación ni inversión. Las ventas de abril se usan solo como base de comparación. En mayo se paga todo el costo variable y fijo. Los cobros de saldos anteriores se informan aparte.',
 'Entregá los datos a una IA externa de tu elección. Guardá la consulta y el resultado. Calculá por tu cuenta, después pedí una crítica a tu primera solución. Documentá discrepancias, supuestos y una recomendación que se pueda refutar.',
 'Criterio del comité: la utilidad mide el desempeño del período. La caja mínima determina si el plan se sostiene con el calendario de cobros y pagos.',
 'concepto,valor\nunidades_abril,'+q+'\nprecio_abril,'+p+'\nunidades_mayo,'+(q+10)+'\nprecio_mayo,'+(p-5)+'\nvariable_unitario,30\nfijo_mayo,'+(1000+b)+'\ncaja_inicial_mayo,600\ncobros_anteriores,200\nporcentaje_cobrado_de_mayo,60\ncaja_minima,500',
 'El director afirma que una utilidad positiva garantiza que se puede sostener la promoción. Respondé con una conciliación y una condición para cambiar tu decisión.',
 [['Cambio de facturación mayo menos abril',(q+10)*(p-5)-q*p,'Revisá los precios y las cantidades de ambos períodos.'],['Resultado operativo de mayo',(q+10)*(p-35)-1000-b,'Controlá que cada costo se impute una sola vez.'],['Caja final de mayo',800+.6*(q+10)*(p-5)-30*(q+10)-1000-b,'Distinguí lo vendido de lo efectivamente cobrado.'],['Cobro mínimo de ventas de mayo para cerrar con 500, en %',100*(500-800+30*(q+10)+1000+b)/((q+10)*(p-5)),'Despejá la tasa de cobro de la ecuación de caja. No la limites a 100 si el caso es inviable.']],
 'Rehacé la propuesta con 10 puntos porcentuales menos de cobro. Incluí el saldo de caja estresado y cuánto falta para el mínimo.','Entregá un memo con decisión, puente de ingresos, caja, alternativa, dato que cambiaría tu postura y responsable del seguimiento. Prepará la planilla y el historial para defenderlos.',F]]
}
export function grade(seed,i,w){
 const c=cases(seed)[i],errors=[]
 if(!c||!w||!Array.isArray(w.nums))return ['Completá el caso.']
 c[7].forEach(([label,key,hint],j)=>{
 const val=String(w.nums[j]??'').trim().replace(',','.')
 if(!/^-?\d+(\.\d+)?$/.test(val)||Math.abs(Number(val)-key)>.00501)errors.push(label+' · '+hint)
 })
 const fields=['ask','reply','audit','retry','change','memo']
 fields.forEach((f,j)=>{if(typeof w[f]!=='string'||w[f].trim().length<[35,30,40,30,30,i===7?180:60][j])errors.push(['Especificá una tarea, datos y formato.','Pegá el fragmento relevante de la primera respuesta.','Mostrá tu fórmula, sustitución y comprobación.','Pedí una revisión específica.','Registrá qué cambió en la segunda respuesta.','Desarrollá la conclusión y sus límites.'][j])})
 if(new Set(fields.map(f=>w[f]?.trim().toLowerCase())).size!==6)errors.push('Cada evidencia debe documentar un paso distinto.')
 if(!/[0-9]/.test(w.audit)||!/[0-9]/.test(w.memo))errors.push('Incluí cifras en la comprobación y en el informe.')
 if(i===6&&w.round!==3)errors.push('Cerrá las tres rondas de pronóstico.')
 return errors
}
