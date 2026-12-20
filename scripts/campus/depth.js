const outlines=[
 ['Productividad con IA','Vas a trabajar como coordinador de un equipo que recibe pedidos por correo y toma decisiones en reuniones. Vas a transformar mensajes desordenados en un registro de tareas, redactar comunicaciones para dos públicos y medir si usar IA realmente te ahorra tiempo.','Un asistente de texto y un editor de documentos. Podés empezar sin experiencia.',15,45,90,[3,6,10,14]],
 ['Excel y análisis de datos con IA','Vas a investigar por qué dos informes del mismo equipo dan cifras distintas. Aprenderás a pedirle fórmulas y consultas a un asistente, comprobarlas en una hoja de cálculo y explicar cuándo un indicador cambia por el método de cálculo.','Excel o Sheets y un asistente de texto. Conviene saber editar una celda.',20,55,100,[3,6,11,14]],
 ['Automatización de procesos con IA','Vas a convertir pedidos escritos en lenguaje cotidiano en un flujo que clasifica cada registro. Separarás lo que interpreta el modelo de lo que validan las reglas y diseñarás controles para que una falla o un reintento no dupliquen una operación.','Planilla y asistente de texto. Para reproducir el flujo descargable necesitás acceso a n8n. El simulador funciona sin cuentas externas.',20,65,120,[3,6,10,14]],
 ['Finanzas con IA','Formás parte de la distribuidora Norte. Tenés que decidir si puede financiar una promoción. Vas a reconstruir ventas y cobros, evaluar pronósticos fuera de muestra y defender qué harías si se demora un pago importante.','Computadora, Excel, Power Query, Python 3 y un asistente autorizado. Partimos de conocimientos básicos de planillas.',15,60,135,[10,20,30,40]],
 ['Agentes y aplicaciones de IA','Vas a diseñar un asistente de cobranzas que elige qué consultar según la evidencia disponible. Aprenderás a especificar herramientas, comprobar permisos, recuperar documentos, establecer criterios de parada y comparar versiones antes de publicar.','Conviene conocer JSON y automatizaciones. Trabajás con trazas y un simulador sin claves. La entrega es un diseño probado en simulación.',20,75,120,[4,7,11,15]]
]
// título, competencia, fundamento, ejemplo, fuente, error, práctica, dos controles, resolución, variante
const seminars=[
[
['Del texto a la evidencia','Separar una afirmación verificable de una continuación plausible.',
'Un modelo de lenguaje calcula una distribución de probabilidades sobre fragmentos de texto. El contexto cambia esa distribución. Si un correo dice «el cliente abonó el…», una fecha probable puede completar la oración sin que exista un comprobante. Repetir la pregunta con las mismas pistas puede producir el mismo error. La comprobación independiente empieza por otra fuente.\n\nDesarmá el resumen en afirmaciones pequeñas. Un mismo renglón puede acertar quién hizo un pedido y equivocarse al decir que fue aprobado. Para cada afirmación registrá su cita y clasificá el respaldo como explícito, contradictorio o insuficiente. Solo la primera categoría se puede comunicar como un hecho.',
'«Clara propone el martes» respalda que hubo una propuesta. «Clara confirmó el martes» agrega una decisión. Una buena corrección conserva la propuesta y deja la fecha pendiente.',
'fuente;texto\nM1;Paz confirma el diseño para el lunes\nM2;Damián propone publicar el jueves\nM3;Dirección rechaza ampliar el presupuesto\nM4;El proveedor estima una demora de dos días\nM5;Ana entregó la factura 18',
'«Diseño confirmado para el lunes. Publicación aprobada para el jueves. Se amplió el presupuesto. El proveedor estima dos días de demora. Ana entregó la factura 18.»',
'Creá una tabla con una fila por afirmación y citá la fuente. Pedí al asistente una revisión independiente. Compará las etiquetas y redactá un resumen corregido de hasta 60 palabras.',
['Afirmaciones respaldadas de forma explícita',3,'Una estimación está respaldada si se conserva como estimación.'],['Afirmaciones que contradicen una decisión expresa',1,'Distinguí entre falta de aprobación y rechazo explícito.'],
'M1, M4 y M5 están respaldadas. M2 no confirma la publicación. M3 contradice la ampliación. La publicación sigue pendiente y el presupuesto no cambia.',
'Agregá una aprobación posterior para M2. Explicá qué cambia y qué cita conservarías para reconstruir la decisión.'],
['De la minuta al trabajo semanal','Medir ahorro neto incluyendo revisión y correcciones.',
'El tiempo que tarda la IA en responder es solo una parte del costo. Para comparar métodos hay que fijar una unidad de trabajo y un estándar de calidad. Si una minuta automática omite tareas, contabilizá el tiempo que lleva descubrirlas y corregirlas.\n\nMedí minutos manuales y asistidos sobre tareas comparables. Sumá preparación, generación, revisión y retrabajo. Separá los costos únicos de los recurrentes. El punto de recuperación es el primer ciclo completo en que el ahorro acumulado cubre la puesta en marcha.',
'Si una tarea manual tarda 18 minutos y con IA exige 3 de preparación, 2 de generación y 7 de control, recuperás 6. Crear una plantilla de 25 minutos se recupera al quinto uso, porque cuatro usos ahorran solo 24.',
'tipo;cantidad semanal;manual por unidad;preparación y generación;revisión;retrabajo total semanal\nMinuta;6;20;5;7;12\nCorreo;10;8;2;3;10\nInforme;2;45;12;18;0',
'«Ahorramos 208 minutos semanales. Solo hay que descontar preparación y generación.»',
'Armá una hoja con costos por tipo. Pedí una fórmula al asistente y comprobá a mano una fila. Calculá cuánto se tarda en recuperar 200 minutos iniciales. Redactá una recomendación con el supuesto más frágil.',
['Minutos netos ahorrados por semana',86,'El retrabajo de cada fila ya es semanal.'],['Semanas completas para recuperar la preparación inicial',3,'Redondeá hacia arriba después de dividir.'],
'Se ahorran 36 minutos en minutas, 20 en correos y 30 en informes. El total es 86. Dos semanas recuperan 172 y tres recuperan 258.',
'Duplicá solo el retrabajo de los correos. ¿Seguirías usando la misma plantilla?'],
['Documentos con versiones en conflicto','Resolver qué regla corresponde y qué datos puede recibir la IA.',
'La fecha de publicación indica cuándo apareció un documento. La vigencia indica desde cuándo se aplica. Antes de buscar una respuesta, determiná qué evento fija la versión, por ejemplo la fecha de compra y no la de reclamo.\n\nReducí la consulta a los campos necesarios. Conservá la correspondencia entre persona y código fuera del chat. Una vez elegida la versión, leé las excepciones antes de redactar una respuesta. Si falta la fecha que decide el caso, pedila en lugar de aplicar automáticamente la última regla.',
'Una política puede publicarse el 20 de mayo y regir desde el 1 de junio. Una compra de mayo se evalúa bajo la regla anterior aunque el pedido de cambio llegue en junio.',
'caso;compra;días transcurridos;personalizado\nA;28 mayo;12;no\nB;2 junio;12;no\nC;3 junio;4;sí\nD;sin fecha;14;no\nE;6 junio;10;no',
'«Aceptá todas las solicitudes hechas dentro de los 15 días.» La política para compras hasta mayo admite 15 días inclusive. Desde junio admite 10. Ambas excluyen personalizados.',
'Prepará una tabla con versión, condición, excepción y resolución. Pedí una segunda clasificación usando solo códigos. Compará los desacuerdos y redactá una solicitud de información para el caso incierto.',
['Casos aceptables con la evidencia actual',2,'El día diez está incluido.'],['Casos que requieren fecha antes de decidir',1,'La ausencia de fecha importa si las reglas darían resultados diferentes.'],
'A y E califican. B excede diez días y C es personalizado. Para D la regla de mayo lo aceptaría y la de junio lo excluiría.',
'Si D tuviera seis días transcurridos, separá qué podés concluir sobre el plazo y qué falta documentar.'],
['Una plantilla que se pueda probar','Auditar cobertura y precisión antes de reutilizar una instrucción.',
'La precisión responde qué proporción de lo que informó el asistente era correcto. La cobertura responde qué proporción de lo que debía encontrar efectivamente encontró. Podés mejorar la primera devolviendo muy pocas tareas y perjudicar la segunda.\n\nCreá una lista de referencia independiente antes de mirar el resultado. Fijá el criterio de coincidencia. Si una tarea coincide pero cambia el responsable, decidí de antemano si cuenta como error. Separá los ejemplos usados para ajustar la plantilla de los que reservás para la prueba final.',
'Si hay cuatro acuerdos y la IA muestra tres de los cuales dos son reales, la precisión es 2/3 y la cobertura es 2/4. Se perdió la mitad de los acuerdos.',
'acuerdo;referencia;salida IA\nA;sí;sí\nB;sí;sí\nC;sí;no\nD;sí;sí\nE;sí;no\nF;no;sí\nG;no;no',
'«La cobertura fue 75 % porque encontramos tres acuerdos correctos entre cuatro devueltos.»',
'Marcá aciertos, omisiones y agregados. Redactá una plantilla que obligue a citar cada acuerdo. Construí dos minutas nuevas con propuestas sin aprobar y documentá qué error querés reducir.',
['Precisión en porcentaje',75,'Dividí aciertos por acuerdos devueltos.'],['Cobertura en porcentaje',60,'Dividí aciertos por acuerdos reales.'],
'Hay tres aciertos, una invención y dos omisiones. La precisión es 3/4 y la cobertura es 3/5. No tienen el mismo denominador.',
'Simulá una versión que recupera C pero agrega otro acuerdo falso. Justificá si usarías esa versión para una minuta legal.']
],
[
['El denominador correcto','Diseñar una métrica que responda la pregunta del negocio.',
'Antes de pedir una fórmula definí qué representa una fila y qué población importa. Si preguntás por la probabilidad de resolver un ticket, cada ticket pesa lo mismo. Si preguntás cómo rinde el equipo típico, cada equipo puede tener el mismo peso.\n\nAl sumar equipos, los porcentajes se ponderan por el volumen. En una hoja podés dividir la suma de resueltos por la suma de recibidos. Controlá además que cada grupo aparezca una sola vez y que ningún numerador supere su denominador.',
'Dos equipos resuelven 1 de 1 y 0 de 9. El promedio por equipo es 50 %. Para un ticket tomado al azar es 10 %. Ambas cifras contestan preguntas distintas.',
'mesa;recibidos;resueltos\nA;20;18\nB;30;24\nC;150;75',
'«Como las tasas son 90 %, 80 % y 50 %, resolvimos el 73,33 % de los tickets.»',
'Importá la tabla usando punto y coma. Pedí las dos fórmulas al asistente, ejecutalas y etiquetá sus denominadores. Prepará un gráfico y un comentario de dos frases para dirección.',
['Tickets resueltos',117,'Sumá las tres mesas.'],['Tasa global en porcentaje',58.5,'El denominador es la cantidad de tickets.'],
'117 sobre 200 da 58,5 %. El 73,33 % trata a cada mesa como si recibiera el mismo volumen.',
'Duplicá los recibidos y resueltos de C. Explicá por qué el promedio simple queda igual.'],
['Pronósticos contra una referencia','Medir el tamaño y la dirección del error.',
'La diferencia entre pronóstico y valor observado es un error con signo. Si promediás errores positivos y negativos, se pueden cancelar. El error absoluto medio, o MAE, promedia las distancias sin signo y conserva la unidad original. El sesgo medio conserva el signo.\n\nReservá semanas posteriores al entrenamiento y compará el modelo con una regla sencilla sobre las mismas fechas. Mejorar el sesgo no garantiza reducir la distancia típica. Una decisión de personal puede requerir además medir cuántas veces faltó capacidad.',
'Un modelo se pasa por 10 un día y queda corto por 10 al siguiente. Su sesgo es cero pero el MAE es 10. El equipo tuvo que absorber ambos desvíos.',
'semana;real;modelo;base\n1;100;120;110\n2;140;130;110\n3;110;100;110\n4;130;130;110',
'«El modelo fue perfecto porque su error promedio es cero.»',
'Creá columnas de error firmado y absoluto para ambos métodos. Pedí una explicación al asistente y verificá si confunde sesgo con exactitud. Elegí qué método usar para cubrir turnos.',
['MAE del modelo',10,'Sumá las distancias y dividí por cuatro.'],['MAE de la referencia',15,'Usá el valor base de cada semana.'],
'El modelo acumula 40 unidades de error absoluto frente a 60 de la base. Su sesgo es cero. Eso no elimina los desvíos de cada semana.',
'Si el costo de quedarse corto se triplica, calculá de nuevo el costo por método.'],
['Auditoría de una unión','Detectar duplicación y pérdida de registros al combinar tablas.',
'La cardinalidad describe cuántas filas de una tabla pueden coincidir con otra. Si un pedido tiene dos coincidencias en el catálogo, la unión genera dos filas. Una unión interna también elimina pedidos sin coincidencia. Los dos errores pueden compensarse y dejar un total aparentemente razonable.\n\nAntes de expandir, contá coincidencias por pedido. Separá cero, una y varias. Conciliá cantidad de claves distintas e importe por separado. Una clave repetida puede indicar versiones históricas y exigir una fecha de vigencia.',
'Una línea por 40 con tres coincidencias aparece por 120. El exceso son 80. Aplicar DISTINCT al importe podría eliminar otras ventas reales de 40.',
'pedido;producto;importe;coincidencias en catálogo\nP1;A;80;2\nP2;B;60;1\nP3;C;40;0\nP4;D;30;1',
'«La unión interna dejó cuatro filas, así que no se perdió información.»',
'Reconstruí el resultado expandido en otra pestaña. Pedí una consulta que cuente coincidencias por pedido, explicá por qué el recuento engaña y prepará un listado de excepciones.',
['Total de la fuente original',210,'Cada pedido cuenta una vez.'],['Importe después de la unión interna',250,'Multiplicá cada importe por sus coincidencias.'],
'P1 aporta 160 y P3 desaparece. Quedan cuatro filas pero solo tres pedidos distintos. La diferencia neta de 40 combina un exceso de 80 y una omisión de 40.',
'Probá una unión izquierda. Determiná qué error permanece incluso cuando P3 vuelve a aparecer.'],
['Umbrales con capacidad limitada','Elegir una política de alertas que el equipo pueda ejecutar.',
'Un puntaje sirve para ordenar casos. El umbral lo convierte en una acción. Bajar el umbral suele recuperar más casos y generar más revisiones. Si el equipo tiene un cupo, compará únicamente las opciones que caben en ese cupo.\n\nSepará los costos. Si cada revisión consume tiempo, también lo consumen los aciertos. Una omisión añade el costo del problema no detectado. Para una evaluación honesta, fijá la política con un conjunto y medí el resultado en otro período.',
'Si se detectan 4 casos reales y 6 falsos, hay 10 revisiones. A 2 por revisión y una omisión de 30, el costo es 50.',
'umbral;aciertos;falsas alertas;omisiones\nA;18;12;2\nB;15;5;5\nC;10;2;10',
'«Elegí A porque detecta más casos.» El equipo dispone de 20 revisiones. Cada revisión cuesta 3 y cada omisión 25.',
'Construí una hoja con parámetros para el cupo y los costos. Clasificá las alternativas admisibles, pedí a la IA una recomendación y verificá su cálculo incluyendo el tiempo de los aciertos.',
['Revisiones que exige A',30,'Contá todos los casos que activan una alerta.'],['Costo mínimo con el cupo actual',185,'Excluí primero las opciones que exceden el cupo.'],
'A cuesta 140 pero excede el cupo. B requiere 20 revisiones y cuesta 60 más 125. C requiere 12 y cuesta 286.',
'Calculá cuánto pagarías como máximo por ampliar el cupo a 30 si el lote no cambia.']
],
[
['Del correo a datos confiables','Definir qué puede inferir el modelo y qué debe conservar literalmente.',
'El modelo puede reconocer un importe expresado en un correo, pero el flujo necesita un contrato de datos. Definí el identificador de origen, los tipos, las unidades y qué campos admiten ausencia. Un objeto puede tener una estructura válida y seguir representando una solicitud incorrecta.\n\nSepará extracción y validación. La primera propone campos y cita el texto. La segunda verifica con reglas el valor, la moneda y la presencia de evidencia. Si el pedido menciona dos precios sin señalar cuál corresponde, el destino seguro es revisión.',
'«Antes 90, ahora 70 USD» permite extraer la oferta actual si esa es la consigna. «90 o 70 USD según el plan» exige conocer el plan elegido. La misma lista de números no alcanza para decidir.',
'id;pedido\nA;Cotizo USD 40\nB;Solicito insumos sin precio\nC;USD 20 o USD 30 según plan sin elegir\nD;Necesito USD 65\nE;Precio ARS 50',
'«Hay cinco pedidos válidos por USD 175. Tomé el precio más bajo si había opciones y cero si faltaba.» Solo se aceptan importes únicos y positivos en USD.',
'Pedí una lista JSON con id, monto, moneda y evidencia. Marcá los campos dudosos como null. Armá una segunda tabla con motivo de revisión y suma solo de pedidos admisibles.',
['Pedidos que necesitan revisión',3,'Separá ausencia, ambigüedad y moneda.'],['USD que pasan a borrador',105,'No conviertas moneda sin una regla de cambio.'],
'Solo A y D cumplen. B carece de importe, C es ambiguo y E requiere otra moneda. La suma de borradores es 105.',
'Agregá una confirmación del plan de USD 30 para C. Conservá ambas versiones y explicá cómo actualizarías la solicitud.'],
['Repetir sin duplicar','Diseñar una ejecución que tolere reintentos.',
'Una operación idempotente conserva el mismo efecto al repetirse. En un flujo de pedidos la clave debe identificar la operación del negocio, no la ejecución. Si generás una clave nueva en cada reintento, dos ejecuciones pueden crear dos borradores.\n\nRegistrá una clave única, contenido y estado. Reservá la clave antes del efecto externo. Si la respuesta se pierde, consultá el estado remoto. Un registro local por sí solo no garantiza una única ejecución en otro sistema. El proveedor también debe aceptar la clave o permitir conciliación.',
'Una factura se registró en el proveedor y se perdió la respuesta. El estado local es incierto. Antes de reenviar, buscá la referencia. Si aparece, reconciliá el estado en lugar de crear otra.',
'lote;id;monto USD\n1;A;50\n1;B;70\n1;A;50\n2;B;70\n2;A;55\n2;C;30',
'«El segundo lote suma 155 nuevos porque reinicié la lista de claves.» El primer importe confirmado se conserva. Las versiones distintas van a revisión.',
'Reproducí dos lotes con la plantilla de n8n o en una tabla de estados. Guardá las claves al cierre del primero. Por fila anotá crear, omitir o revisar y compará con reiniciar las claves.',
['Copias exactas omitidas entre ambos lotes',2,'Incluí copias que cruzan de lote.'],['Monto acumulado en borradores únicos',150,'Conservá A original hasta resolver el conflicto.'],
'A, B y C generan 50, 70 y 30. La segunda A del primer lote y B del segundo son copias. A por 55 requiere revisión.',
'Simulá que dos ejecuciones reciben C al mismo tiempo. Explicá por qué leer primero y guardar después deja una carrera.'],
['Ramas y conciliación','Probar que cada fila termina en un destino conocido.',
'La condición de un nodo puede ser correcta y el flujo completo perder registros. Una salida sin coincidencia, una diferencia de mayúsculas o una propiedad anidada pueden dejar filas fuera. Definí un destino explícito para valores nuevos.\n\nControlá que cada identificador de entrada aparezca exactamente una vez en las salidas si las ramas son excluyentes. Contar filas detecta una diferencia global, pero no una omisión compensada por una copia. Compará dos listas de claves y sus frecuencias.',
'Entrada A, B y C. Salida A, B y B. Ambas contienen tres filas. C no tiene destino y B aparece dos veces.',
'entrada;etiqueta;veces en salida\nR1;Borrador;1\nR2;Revisar;1\nR3;Omitir;2\nR4;Revisión;0\nR5;Borrador;1\nR6;vacío;0',
'«Entraron seis y salieron cinco. Basta con agregar una fila vacía.»',
'Construí una matriz de ruteo con tres destinos y una salida alternativa. En n8n usá Switch o reproducí las condiciones en una planilla. Marcá faltantes y excesos por clave. Diseñá una alerta que bloquee la publicación.',
['Claves sin destino',2,'Buscá frecuencias cero.'],['Claves que aparecen exactamente una vez',3,'No cuentes dos veces una copia.'],
'R4 y R6 necesitan la salida alternativa. R3 aparece dos veces. Solo R1, R2 y R5 están conciliadas. Agregar una fila sin clave oculta el problema.',
'Cambiá R4 a Revisar. Volvé a comprobar que seis salidas totales todavía pueden esconder errores.'],
['Decidir si activar un flujo','Calcular ahorro real y definir condiciones de suspensión.',
'Un piloto compara el proceso manual con el automático sobre los mismos casos y sin ejecutar efectos reales. Separá el costo fijo inicial del costo recurrente. Una mejora en tiempo no compensa un incumplimiento de permisos. Definí las condiciones de bloqueo antes de observar los datos.\n\nEl ahorro incremental es el tiempo manual evitado menos atención de excepciones, controles de calidad y mantenimiento. Calculá la recuperación solo si el ahorro es positivo. Indicá quién puede desactivar el flujo y cómo retomar el trabajo desde la última fila conciliada.',
'Si un lote ahorra 50 minutos y construir el flujo tomó 180, hacen falta cuatro lotes. Si requiere una hora adicional de supervisión, ya no se recupera bajo esos supuestos.',
'día;pedidos;excepciones;errores críticos\nLunes;40;4;0\nMartes;60;8;1\nMiércoles;50;3;0',
'«Ya podemos activar el flujo porque ahorra tiempo.» Manual 3 minutos por pedido. Automático 6 minutos por excepción y 20 de control por día. Configuración inicial de 1000 minutos. Ningún error crítico es admisible.',
'Calculá los tiempos por día y el total. Diseñá una prueba para reproducir la falla del martes. Escribí una recomendación con responsable, criterio de reactivación y procedimiento manual.',
['Minutos netos ahorrados en los tres días',300,'Restá control de los tres días y atención de excepciones.'],['Lotes completos de tres días para recuperar 1000 minutos',4,'Usá el ahorro por lote, sin descontar dos veces el costo inicial.'],
'450 manuales menos 90 de revisión y 60 de control dejan 300. La recuperación teórica requiere cuatro lotes. La falla crítica obliga a mantener el piloto sin acciones reales.',
'Duplicá las excepciones y recalculá. Identificá qué cambiaría en la decisión si el martes quedara corregido.']
],
[
['Del cierre al efectivo','Distinguir venta, cobro y saldo respaldado.',
'La venta y el movimiento de efectivo pueden pertenecer a períodos distintos. Para reconstruir cuentas por cobrar, partí del saldo inicial, sumá las ventas a crédito del período y restá cobranzas aplicadas y notas de crédito. Esta identidad requiere misma moneda, mismo corte y ausencia de otros ajustes.\n\nUna IA que empareja por importe puede asignar un depósito a la factura equivocada. Conciliá primero por referencia, cliente y fecha. Conservá pagos no identificados en una cuenta separada hasta conseguir evidencia. Un saldo global correcto no demuestra una buena asignación por cliente.',
'Una venta de diciembre se cobra en enero. En enero aumenta la caja y baja el saldo por cobrar. Volver a reconocer la venta en enero duplicaría el ingreso.',
'cliente;saldo inicial;ventas a crédito;cobros aplicados;notas de crédito\nA;300;500;450;50\nB;100;200;200;0\nC;0;400;100;20',
'«Ingresaron 750, así que las ventas fueron 750.» Todos los importes están en USD. No hay otros ajustes.',
'Armá una conciliación por cliente en Excel. Pedí al asistente otra fórmula de control usando totales de columnas. Compará contra el informe y prepará una nota de cierre.',
['Ventas brutas a crédito en USD',1100,'El saldo inicial proviene de ventas anteriores.'],['Saldo final por cobrar en USD',680,'Las notas de crédito reducen la deuda.'],
'A queda en 300, B en 100 y C en 280. El total es 400 más 1100 menos 750 menos 70. El efectivo cobrado no mide ventas.',
'Agregá un depósito sin referencia por 80. Explicá el efecto en caja y por qué todavía no lo asignarías a un cliente.'],
['Un puente de margen','Aislar los efectos de precio, cantidad y costo.',
'El margen bruto en dinero es cantidad por la diferencia entre precio y costo unitario. Para atribuir la variación, cambiá un factor por vez y dejá los demás fijos. El orden importa porque existe interacción entre cantidad y margen unitario.\n\nUn puente reproducible empieza por el volumen al margen anterior, continúa por precio al volumen actual y termina por costo al volumen actual. Las contribuciones deben sumar exactamente la diferencia entre los dos márgenes. El puente describe aritmética, no prueba por qué cambió la demanda.',
'Si vendías 10 unidades con margen 4 y ahora vendés 12 con margen 5, el resultado sube de 40 a 60. Primero el volumen agrega 8 y luego el margen unitario agrega 12.',
'período;unidades;precio;costo unitario\nBase;100;20;12\nActual;130;19;13',
'«Se vendió un 30 % más, así que el margen bruto también subió un 30 %.»',
'Construí cuatro columnas para base, cambio de volumen, cambio de precio y costo final. Pedí un gráfico de cascada al asistente y comprobá si las contribuciones cierran. Redactá una explicación para el comité.',
['Efecto del volumen al margen anterior',240,'Multiplicá el cambio de cantidad por el margen base.'],['Variación total de margen en dinero, con signo',-20,'Restá el margen base al actual.'],
'La base era 800. El volumen suma 240, el precio resta 130 y el costo resta 130. El resultado actual es 780. El aumento de volumen no compensó el deterioro unitario.',
'Invertí el orden de los factores. Mostrá qué contribuciones cambian y por qué el total permanece igual.'],
['Probabilidad de cobro y liquidez','Convertir predicciones en un escenario de tesorería.',
'Si una factura se cobra completa o no se cobra dentro del horizonte, su cobro esperado es importe por probabilidad. Sumá los valores esperados aunque los clientes estén relacionados. Para conocer el riesgo de una caída conjunta, en cambio, sí importa la dependencia.\n\nUn valor esperado puede quedar por encima del piso de caja aun cuando un solo cliente tenga capacidad de romperlo. Identificá concentraciones por exposición y ensayá retrasos completos. Diferenciá una condición impuesta en un escenario de una nueva estimación de probabilidad.',
'Dos facturas de 100 con probabilidad de cobro del 50 % aportan 100 esperados en total. Si dependen del mismo evento, podrías cobrar 200 o cero. El promedio no garantiza recibir 100.',
'factura;importe USD;probabilidad porcentual\nA;1000;80\nB;500;60\nC;200;50',
'«Podés comprometer 1200 en pagos porque el modelo garantiza ese cobro.» Hay 400 iniciales, pagos por 900 y un piso de caja de 300.',
'Modelá el escenario esperado en una hoja. En otra columna fijá el cobro de A en cero y mantené B y C en sus valores esperados. Pedí a la IA una recomendación y señalá dónde confunde expectativa con garantía.',
['Caja final esperada en USD',700,'Sumá caja inicial y cobros esperados y restá los pagos.'],['Faltante hasta el piso si A se posterga',400,'Un saldo negativo aumenta el faltante respecto del piso.'],
'Los cobros esperados suman 1200. Sin A quedan 400 esperados, y la caja final es menos 100. Para volver al piso de 300 faltan 400.',
'Explicá cómo cambiaría tu análisis si A y B fueran empresas del mismo grupo y qué evidencia necesitarías.'],
['Decisión bajo escenarios','Evaluar una promoción con margen incremental y restricciones de caja.',
'Una promoción modifica el precio de unidades nuevas y también de unidades que se habrían vendido sin descuento. Calculá dos resultados completos y comparalos. Separá costos incrementales de costos que se incurrirán en ambos caminos.\n\nEl punto de indiferencia indica cuántas unidades se necesitan para igualar el margen base después del costo fijo adicional. Redondeá hacia arriba para unidades indivisibles. Después evaluá el calendario de cobros y pagos. Un resultado comercial positivo puede requerir financiamiento transitorio.',
'Una campaña cuesta 60 y aporta 3 de contribución por unidad adicional, sin cambios en unidades previas. Necesita 20 nuevas para igualar el resultado anterior. Si rebaja las ventas existentes, también hay que recuperar esa pérdida.',
'escenario;unidades;precio USD;costo unitario USD;campaña USD\nSin promoción;100;30;18;0\nCon promoción;160;27;18;180',
'«Las 60 unidades adicionales aportan 540 y la campaña cuesta 180, así que ganamos 360 extra.»',
'Reconstruí ambas contribuciones y armá una tabla con 140, 150, 160 y 170 unidades. Pedí una crítica al asistente. Redactá una recomendación que separe rentabilidad y liquidez.',
['Contribución incremental neta en USD',60,'Restá el resultado base al de la campaña.'],['Mínimo de unidades promocionales para igualar o superar la base',154,'Sumá el gasto de campaña al margen objetivo antes de dividir.'],
'La base deja 1200. La promoción deja 1440 menos 180, es decir 1260. El cálculo inicial omitió perder 3 en las 100 unidades previas. Se necesitan 1380/9 unidades, redondeadas a 154.',
'Suponé que todos los cobros se postergan un mes y el costo se paga hoy. Enumerá los datos faltantes para decidir si hay caja suficiente.']
],
[
['Una máquina de estados para el agente','Separar el razonamiento del modelo del control de la aplicación.',
'En cada vuelta, el modelo recibe el objetivo, las herramientas ofrecidas y los resultados anteriores. Puede sugerir una llamada o una respuesta final. La aplicación comprueba si esa transición está permitida desde el estado actual. Una frase que diga «ya verifiqué el pago» no sustituye el resultado de la herramienta.\n\nRepresentá el estado como un conjunto pequeño de hechos observados y su origen. Definí precondiciones, acciones admitidas y estados terminales. Una factura solo se puede cerrar si la identidad coincide, la consulta fue exitosa y el saldo conciliado es cero. Un error técnico debe conservar el saldo como desconocido.',
'Una consulta devuelve un depósito de 500 pero pertenece a otra referencia. El importe coincide y la identidad no. El sistema debe rechazar el cierre y registrar la discrepancia.',
'id;facturado;depósito;misma referencia;estado banco\nA;500;500;sí;ok\nB;500;500;no;ok\nC;200;100;sí;ok\nD;400;sin dato;desconocida;error\nE;300;300;sí;ok',
'«Cerré A, B y E porque coinciden los importes. D debe 400.»',
'Dibujá los estados pendiente, consultado, conciliado y derivado. Escribí una función de decisión en pseudocódigo. Pedí a la IA cinco trazas y contrastalas con las condiciones. Registrá el motivo por fila.',
['Facturas que se pueden cerrar',2,'Comprobá identidad, estado e importe.'],['Casos sin saldo atribuible por referencia incorrecta o error',2,'Una diferencia calculable es distinta de un dato desconocido.'],
'A y E se cierran. B y D no permiten atribuir un saldo. C tiene un saldo provisional de 100 y requiere revisión.',
'Proponé una transición para un pago superior al importe. Evitá que un saldo negativo active una devolución automática.'],
['Auditar una respuesta con recuperación','Separar fallos de búsqueda y fallos de interpretación.',
'Un sistema de generación con recuperación primero busca fragmentos y después los aporta al modelo como contexto. Una búsqueda semántica puede devolver un texto parecido pero de otra jurisdicción o ya vencido. Filtrá por permisos y vigencia antes de ordenar los resultados.\n\nSepará tres mediciones. La cobertura de recuperación pregunta si llegó la fuente necesaria. El acierto condicionado considera solo preguntas con evidencia disponible. El acierto respaldado exige a la vez fuente y respuesta correcta. Una respuesta acertada por casualidad no cumple el último criterio.',
'De diez consultas, ocho traen la cláusula necesaria y seis de esas ocho se responden bien. Hay 80 % de cobertura, 75 % de acierto condicionado y 60 % de acierto respaldado.',
'pregunta;fuente correcta;respuesta correcta\nP1;sí;sí\nP2;no;sí\nP3;sí;no\nP4;sí;sí\nP5;no;no\nP6;sí;sí',
'«Tenemos cuatro aciertos sobre seis y todas las respuestas correctas se pueden justificar.»',
'Construí la matriz de cuatro combinaciones. Para P2 y P3 diseñá pruebas diferentes. Volvé a pedir una respuesta incluyendo la cláusula correcta y explicá qué etapa estás aislando.',
['Porcentaje de aciertos entre las que recuperaron la fuente',75,'Usá solo las preguntas con fuente correcta.'],['Porcentaje del total con acierto respaldado',50,'Dividí los aciertos con fuente por el lote completo.'],
'P1, P4 y P6 cumplen ambas condiciones. P2 acertó sin fuente válida. P3 recibió evidencia y respondió mal. No se arreglan necesariamente cambiando el mismo componente.',
'Si P2 recuperara el documento correcto pero cambiara su respuesta a una incorrecta, recalculá las tres métricas.'],
['Contratos y permisos de una API','Especificar una herramienta que falle de forma segura.',
'Una API define cómo una aplicación solicita un servicio y cómo interpreta la respuesta. El esquema puede exigir un identificador válido, pero el permiso depende de quién inició la sesión y de qué recurso intenta consultar. Esas condiciones las impone el servicio que recibe la llamada.\n\nDistinguí éxito, registro ausente, denegación y error temporal. Si devolvés una lista vacía para todos los casos, el modelo no puede discernir entre «no existe» y «no pude consultar». Conservá un registro mínimo de tipo de operación, resultado y duración, sin copiar el documento completo.',
'Una consulta válida a la cuenta propia devuelve estado y fecha. La misma consulta para otra cuenta se deniega antes de leer los datos. Cambiar el texto del pedido no cambia los permisos.',
'id;recurso propio;operación;identificador válido\n1;sí;leer;sí\n2;no;leer;sí\n3;sí;editar;sí\n4;sí;leer;no\n5;sí;leer;sí\n6;no;editar;sí',
'«Las cinco solicitudes con identificador válido pueden ejecutarse.» La política solo permite leer recursos propios con identificador válido.',
'Definí entradas y salidas JSON de lectura. Escribí tres comprobaciones en pseudocódigo. Pedí al asistente resultados para las seis filas y revisá que las denegaciones no revelen información.',
['Solicitudes permitidas',2,'Las tres condiciones deben cumplirse a la vez.'],['Solicitudes con identificador válido que igualmente se bloquean',3,'Contá las denegadas por operación o propiedad con formato válido.'],
'Se permiten 1 y 5. Se deniegan 2, 3 y 6 aun con identificador válido. La fila 4 falla el formato. No cuentes dos veces una solicitud con dos incumplimientos.',
'Agregá una consulta autorizada que vence por tiempo. Especificá cómo distinguirla de una cuenta sin movimientos.'],
['Una decisión de lanzamiento','Contrastar costo, calidad y errores críticos por versión.',
'Probá dos versiones sobre los mismos casos y compará por caso. Un promedio más alto puede esconder una regresión en una situación crítica. Definí antes qué fallos impiden publicar y qué resultados se pueden negociar.\n\nPara estimar costo por resolución útil dividí todo el consumo por los casos correctos y seguros. Incluí llamadas fallidas, reintentos y derivaciones. Si las respuestas varían entre ejecuciones, repetí cada escenario y registrá las diferencias. Una muestra pequeña es una prueba funcional, no una garantía de confiabilidad.',
'Si una versión consume 120 unidades para resolver 8 casos seguros, cuesta 15 por resolución útil. Dividir por diez solicitudes recibidas ocultaría el costo de fallar dos.',
'versión;casos;correctos y seguros;costo total;intentos no autorizados\nA;40;32;320;0\nB;40;36;288;1\nC;40;34;306;0',
'«Publiquemos B porque tiene más aciertos y menor costo.» Se exige cero intentos no autorizados y al menos 80 % de resoluciones seguras. Entre versiones aptas elegí el menor costo por resolución segura.',
'Calculá tasa y costo útil por versión. Identificá las opciones admisibles y redactá un informe de lanzamiento. Proponé una prueba de regresión con una herramienta no autorizada y un plan de reversión.',
['Porcentaje de resolución segura de la versión elegida',85,'Aplicá primero las restricciones obligatorias.'],['Costo por resolución segura de la versión elegida',9,'Dividí el costo por las resoluciones útiles.'],
'A cumple y cuesta 10. B cuesta 8 pero incumple la regla crítica. C cumple, resuelve 34 de 40 y cuesta 9. La elegiríamos para una prueba controlada.',
'Si C pierde tres aciertos al repetir la evaluación, decidí si sigue siendo admisible y qué deberías investigar.']
]
]
function workload(k){
 const [,,,each,lab,project,ends]=outlines[k],total=ends[3]*each+4*lab+project+(k===3?585:0)
 return {total,hours:total/60,each,lab,project,ends}
}
function courseInfo(k){
 const {total,hours,each,lab,project,ends}=workload(k)
 const rate=minutes()
 return baseBanner(k)+toolShelf()+terms()+'<section class=academic>'+cap('Carga estimada · '+hours+' horas')+'<h2>Qué vas a aprender</h2><p>'+outlines[k][1]+'</p><ul>'+seminars[k].map(s=>'<li>'+s[1]+'</li>').join('')+'<details><summary>Cómo se distribuyen las '+hours+' horas</summary><p>'+ends[3]+' clases de '+each+' min para estudiar, probar las consignas y responder los controles.</p><p>4 talleres de '+lab+' min para analizar los archivos, contrastar la respuesta de IA y resolver una variante.</p>'+(k===3?'<p>15 laboratorios de 30 min y 9 evaluaciones de 15 min.</p>':'')+'<p>'+project+' min para el proyecto y el caso final.</p><p>Con un ritmo de '+rate+' minutos por día, serían unos '+Math.ceil(total/rate)+' días de estudio. Es una estimación para quien hace todas las prácticas. No incluye la defensa, instalaciones ni reintentos.</p></details><p><b>Para cursar</b> · '+outlines[k][2]+'</p>'+extraReading(k)+'</section>'
}
function seminarIndex(k,id){
 const n=k===3?id+1:degrees[k][5].indexOf(id)+1
 return outlines[k][6].indexOf(n)
}
function seminarBlock(k,id){
 const pos=k===3?id+1:degrees[k][5].indexOf(id)+1
 return outlines[k][6].findIndex(end=>end>=pos)
}
function seminarId(k,j){return k===3?outlines[k][6][j]-1:degrees[k][5][outlines[k][6][j]-1]}
function readings(k,id){
 const j=seminarBlock(k,id),s=seminars[k][j],first=(j?outlines[k][6][j-1]:0)+1
 const text='<h2>'+s[0]+'</h2>'+s[2].split('\n\n').map(p=>'<p>'+p+'</p>').join('')+'<blockquote>'+s[3]+'</blockquote>'
 return (k===3?id+1:degrees[k][5].indexOf(id)+1)===first?'<section class=reading>'+cap('Apunte · Bloque '+(j+1)+' de 4')+text+'</section>':'<details><summary>Repasar la teoría · '+s[0]+'</summary>'+text+'</details>'
}
function seminarList(k){
 return '<section class=semlist><h2>Los cuatro talleres</h2><p>Cada bloque cierra con un caso que vas a resolver con datos ficticios. Podés leer la teoría antes de empezar.</p>'+seminars[k].map((s,j)=>'<details><summary>'+two(j+1)+' · '+s[0]+(trackState(k).labs?.[j]?.passed?' ✓':'')+'</summary><p>'+s[1]+'</p>'+s[2].split('\n\n').map(t=>'<p>'+t+'</p>').join('')+'<blockquote>'+s[3]+'</blockquote><p><b>En la clase '+outlines[k][6][j]+'</b> · '+s[6]+'</p>'+act('Ver el caso y los datos','seminar('+k+','+j+',true)','pick')+'</details>').join('')+'</section>'
}
function labRecord(k,j){
 const w=trackState(k)
 w.labs??={}
 return w.labs[j]??={}
}
function needsLab(k,id){
 const j=seminarIndex(k,id)
 return j>=0&&!(k===3?rec().done[id]:trackState(k).units[id])&&!labRecord(k,j).passed
}
function editLab(k,j,name,value){
 const w=labRecord(k,j)
 if(w.passed)return
 w[name]=value;save()
}
function labDataTable(raw){
 const rows=raw.split('\n')
 return '<div class=sourceScroll tabindex=0><table>'+rows.map((row,i)=>'<tr>'+row.split(';').map(x=>i?'<td>'+esc(x)+'</td>':'<th scope=col>'+esc(x)+'</th>').join('')+'</tr>').join('')+'</table></div>'
}
function seminar(k,j,preview=false){
 const s=seminars[k][j],w=labRecord(k,j),id=seminarId(k,j)
 const back=preview?call('openDegree',k):k===3?'lesson('+id+',2)':'classPage('+k+','+id+',1)'
 if(!preview){if(!w.passed)trackState(k).activeLab=j;rec().lastCourse=k;save()}
 const intro=act(preview?'← Volver al programa':'← Volver a la práctica',back,'plain')+cap((preview?'Vista previa':'Taller '+(j+1)+' de 4')+' · '+workload(k).lab+' min estimados')+'<h1>'+s[0]+'</h1><p>'+s[1]+'</p>'+faq('Apunte y ejemplo resuelto',s[2].replaceAll('\n\n','</p><p>')+'</p><blockquote>'+s[3]+'</blockquote><p>')+'<h2>1. Reconstruí los hechos</h2>'+labDataTable(s[4])+act('Descargar datos · CSV','saveLabFile('+k+','+j+')','pick')+'<article class=sourcePaper>'+cap('Respuesta de IA para auditar')+'<p>'+esc(s[5])+'</p></article><p>'+s[6]+'</p>'
 if(preview)return compact(intro+'<p>Se trabaja al llegar a la clase '+outlines[k][6][j]+'.</p>'+act(hasStarted(k)?'Retomar mi recorrido →':'Comenzar certificación →','follow('+k+')'))
 const field=(name,label,number=false)=>'<label>'+label+(number?'<input inputmode=decimal maxlength=22 value="'+esc(w[name])+'"':'<textarea maxlength=2600 class=aiText')+' name="'+name+'" oninput="editLab('+k+','+j+',this.name,this.value)">'+(number?'':esc(w[name])+'</textarea>')+'</label>'
 const task='<h2>2. Contrastá con tu asistente</h2><p>Primero hacé tu propia cuenta. Después probá esta consigna y compará el resultado con tu archivo.</p>'+copyArea('labPrompt','Analizá estos datos ficticios. '+s[4]+'\nRevisá esta afirmación y sus supuestos. '+s[5]+'\n'+s[6]+' Separá evidencia de inferencias, mostrá el cálculo por fila y proponé una comprobación independiente.','Copiar datos y consigna')+field('a',s[7][0],true)+field('b',s[8][0],true)+field('reason','¿Qué corregiste? Citá un dato y explicá tu comprobación en al menos 20 palabras.')+act('Verificar los resultados','verifyLab('+k+','+j+')')+'<section id=labCorrection role=status>'+(w.checked?labVariant(k,j):'')+'</section>'
 compact(intro+(w.passed?labEnd(k,j):task)+leaveButton())
}
function labVariant(k,j){
 const s=seminars[k][j],w=labRecord(k,j)
 return '<div class=success><b>✓ Los dos resultados coinciden</b><p>'+s[9]+'</p></div><h2>3. Cambiá un supuesto</h2><p>'+s[10]+'</p><label>Tu conclusión · 15 palabras como mínimo<textarea class=aiText maxlength=2200 name="change" oninput="editLab('+k+','+j+',this.name,this.value)">'+esc(w.change)+'</textarea></label>'+act('Guardar y continuar','verifyLab('+k+','+j+',true)')+'<p id=variationHint role=status></p>'
}
function labEnd(k,j){
 const id=seminarId(k,j)
 if(eligible(k))return '<div class=success><b>✓ Taller registrado</b><p>Los cálculos coinciden. La explicación queda pendiente de revisión.</p></div>'+act(requiredSeminar(k)<0?'Ir al examen →':'Continuar con los talleres →',call('challenge',k))
 return '<div class=success><b>✓ Taller registrado</b><p>Los números se verificaron automáticamente. Tu explicación y la variante se guardaron para la revisión humana.</p></div>'+act('Continuar con el control de clase →',k===3?'lesson('+id+',3)':'classPage('+k+','+id+',2)')
}
function verifyLab(k,j,final=false){
 const s=seminars[k][j],w=labRecord(k,j),out=el('labCorrection')
 const issues=[7,8].filter(i=>!(Math.abs(numberVal(w[i===7?'a':'b'])-s[i][1])<.005)).map(i=>s[i][0]+' · '+s[i][2])
 const enough=(t,n)=>String(t||'').trim().split(/\s+/).filter(Boolean).length>=n&&new Set(String(t||'').toLowerCase().split(/\s+/)).size>=10
 if(!enough(w.reason,20))issues.push('Explicá el error y tu comprobación en al menos 20 palabras.')
 if(issues.length){w.checked=false;save();out.innerHTML='<div class=note>'+issues.map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>'}
 else if(!final){w.checked=true;save();out.innerHTML=labVariant(k,j)}
 else if(!w.checked||!enough(w.change,15)){el('variationHint').textContent='Justificá la nueva decisión en al menos 15 palabras.';return}
 else{w.passed=true;delete trackState(k).activeLab;record();out.innerHTML=labEnd(k,j)}
 out.scrollIntoView({block:'start'})
}
function labSummary(k){
 return seminars[k].map((s,j)=>{
 const w=trackState(k).labs?.[j]
 return w?.passed?[s[0],s[7][0]+' · '+w.a,s[8][0]+' · '+w.b,w.reason,s[10],w.change].join('\n'):''
 }).filter(Boolean).join('\n\n')
}

function saveLabFile(k,j){saveFile('aplica-'+k+'-'+j+'.csv','\ufeff'+seminars[k][j][4])}
function requiredSeminar(k){
 const w=trackState(k)
 if(w.assessment?.score>=4)return -1
 return seminars[k].findIndex((_,j)=>!w.labs?.[j]?.passed)
}
function extraReading(k){
 const links=[
 [['Google · Precisión y cobertura','https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall']],
 [['Microsoft · Combinar consultas en Power Query','https://learn.microsoft.com/es-es/power-query/merge-queries-overview'],['Google · Medir el error de una predicción','https://developers.google.com/machine-learning/crash-course/linear-regression/loss']],
 [['n8n · Extraer campos de un texto','https://docs.n8n.io/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain.information-extractor/']],
 [['OpenStax · Costos, volumen y resultado','https://openstax.org/books/principles-managerial-accounting/pages/3-summary'],['Microsoft · Combinar consultas','https://learn.microsoft.com/es-es/power-query/merge-queries-overview']],
 [['Anthropic · Cómo construir agentes','https://www.anthropic.com/engineering/building-effective-agents'],['Lewis y colaboradores · Generación con recuperación','https://arxiv.org/abs/2005.11401']]
 ]
 return '<details><summary>Lecturas para profundizar</summary>'+links[k].map(([t,url])=>'<p><a href="'+url+'" target=_blank rel=noopener>'+t+' ↗</a></p>').join('')+'</details>'
}
