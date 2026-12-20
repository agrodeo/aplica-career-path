// Each exercise has an independent source and explicit checks, separate from the worked example.
const basics=[
['Tu primer chat','Una aplicación es el lugar donde escribís. El modelo es el sistema que produce la respuesta. La inteligencia artificial abarca tareas distintas, desde clasificar correos hasta generar texto. Hoy vas a usar un asistente de texto para transformar una nota desordenada en una lista. El texto que enviás se llama prompt o instrucción. La respuesta es un borrador que todavía tenés que comprobar.',
'Abrí una conversación nueva en un asistente permitido. Marcá las dos opciones del simulador. Copiá el pedido de abajo, pegalo en el cuadro de mensaje y envialo. Leé la respuesta junto a la nota. Si no tenés cuenta, usá el ejemplo resuelto que sigue. Trabajá siempre con ejemplos ficticios.',
'Nota: Eva entrega el informe el martes. Falta confirmar quién revisa los costos. Armá una tabla de tarea, responsable y fecha. Escribí pendiente donde falte información.',
'Eva · informe · martes. Revisión de costos · pendiente · pendiente. Si la app asigna las dos tareas a Eva, pedile que cite el verbo que la vincula con la revisión. La nota solo confirma la entrega.',
'Leo envía el diseño el jueves. Hay que revisarlo antes de publicar. ¿Qué pondrías en tu tabla?',
'Responsable de enviar|Leo|Buscá quién hace el envío.','Responsable de revisar, o pendiente|pendiente|La segunda oración no asigna la tarea.'],
['Cómo genera texto un modelo','LLM significa modelo de lenguaje de gran escala. Durante el entrenamiento se le muestran secuencias de texto y se ajustan valores numéricos internos para reducir errores de predicción. Cuando escribís, el sistema calcula qué fragmentos podrían seguir a tu mensaje y genera una continuación paso a paso. Diferentes continuaciones pueden sonar igual de naturales. Esa capacidad permite redactar y también completar huecos con información falsa.',
'Enviá el pedido en dos conversaciones separadas. Aunque recibas dos veces la misma respuesta, buscá qué palabras se pueden verificar contra el texto de entrada. Repetir la prueba mide consistencia. La evidencia se busca en la fuente.',
'Completá “Se entregó el documento el…” de dos formas plausibles. Después marcá qué parte inventaste.',
'“Lunes” y “jueves” encajan. Ninguna de las dos fechas aparece en el original. Para saberlo necesitarías el recibo de entrega.',
'Nota original «El pago se registró en mayo». El chat devuelve «El pago se registró el 9 de mayo a las 16».',
'Mes respaldado|mayo|Copiá solo el mes de la nota.','Cantidad de precisiones inventadas, día y hora|2|Verificá por separado el día y la hora.'],
['Tokens, contexto y memoria','Un token es una unidad de texto que puede ser una palabra, parte de ella o un signo. La ventana de contexto es el espacio limitado en el que entran instrucciones, parte de la conversación, archivos procesados y la respuesta. La atención permite relacionar fragmentos. Una app puede guardar preferencias o resumir mensajes anteriores. Eso no garantiza que recupere una excepción que escribiste hace una semana.',
'Pegá el pedido y luego mandá “Cambiá el límite a 90 y recalculá”. Abrí otro chat y enviá solo la segunda frase. Compará qué datos pide. Para una decisión importante volvé a incluir las reglas vigentes y verificá la operación aparte.',
'Presupuesto total 100. Precio 85. Envío 10. ¿Entra la compra? Mostrá las tres cifras y el saldo.',
'El costo es 95. Con el límite inicial sobran 5. Al bajarlo a 90 faltan 5. Si solo cambiás el precio en el mensaje y desaparece el envío, la conclusión puede invertirse.',
'El tope original era 150. La última nota lo baja a 120. Precio 112 y flete 14.',
'Tope vigente|120|Usá el último cambio.','Cuánto falta para cubrir la compra|6|Sumá precio y flete antes de restar el tope.'],
['Qué aplicación abrir','ChatGPT, Claude y Gemini permiten conversar y trabajar con texto. Si tu equipo usa Microsoft 365, podés encontrar Copilot dentro de Excel según el acceso habilitado. Para estudiar varias fuentes, NotebookLM permite trabajar con un conjunto de documentos. Primero verificá qué herramientas permite tu equipo, qué archivos pueden leer y si necesitás conservar fórmulas editables. Algunas funciones dependen de la cuenta.',
'Elegí una app disponible en la guía. Probá el mismo pedido dos veces o en dos apps autorizadas. Anotá cuántos datos se conservaron y cuántos tuviste que corregir. Si no podés adjuntar, pegá el fragmento ficticio como texto.',
'Pasá esta nota a una lista de compromisos. No agregues fechas. “Mara confirma la compra. El retiro sigue en discusión”.',
'Una lista de dos compromisos sería incorrecta. Solo la compra está confirmada. Una respuesta más larga puede introducir un error adicional. Si ambas sirven, elegí la que menos edición te lleve.',
'Tu empresa habilitó Copilot dentro de Excel y Claude para redactar textos públicos. Tenés que modificar una fórmula dentro del libro sin copiarlo afuera.',
'Asistente habilitado en el libro|Copilot|Revisá qué permiso acompaña a cada herramienta.','Aplicación donde queda la fórmula|Excel|La hoja tiene que quedar editable.'],
['Elegir la herramienta según el error','Dividí la tarea según qué puede salir mal. Un chat puede convertir una nota en columnas, una hoja calcula valores de forma repetible y una persona valida excepciones. Si el precio cambia mañana, una fórmula que apunta a las celdas de origen recalcula el importe. Una cifra pegada desde un chat queda congelada. Cuando el costo de equivocarte es alto, necesitás una segunda comprobación independiente.',
'En Excel o Google Sheets escribí 3 en A1 y 20 en B1. En C1 escribí =A1*B1 y presioná Enter. Cambiá A1 a 4. Compará el nuevo total con la respuesta original.',
'Extraé cantidad y precio unitario de “Tres licencias a 20 cada una”. Indicá qué fórmula usar en C1 si esos valores van en A1 y B1.',
'Primero se ven 60. Después aparecen 80 sin volver al chat. Si la celda sigue en 60, revisá si pegaste el número en vez de la fórmula.',
'Ahora A1 contiene 5 y B1 contiene 12. Luego el precio sube a 15.',
'Importe inicial|60|Multiplicá 5 por 12.','Importe actualizado|75|Solo cambia B1.'],
['Cómo mejorar una instrucción','Una instrucción útil se puede probar. Indicá la tarea, la fuente permitida, quién va a leer el resultado, el formato y qué hacer cuando falte un dato. Si la salida falla, modificá una condición por vez. Así podés identificar qué parte del pedido solucionó el problema y volver a usarla en otros casos.',
'Probá primero “Contestá al cliente” con la nota del ejemplo. En un chat nuevo usá la versión completa. Marcá cada promesa. Si aparece una fecha de resolución pedí una segunda versión que cite su fundamento o la quite.',
'Nota interna: Revisaremos el caso el lunes. Escribí al cliente en dos frases. Confirmá solo el próximo paso y dejá pendiente la fecha de resolución.',
'“El lunes revisaremos tu caso. Todavía no tenemos una fecha de resolución”. Es verificable porque separa revisión de solución.',
'El equipo dice «Inspección el martes, entrega por definir». La IA promete entregar el martes.',
'Día de inspección|martes|Identificá qué evento tiene fecha.','Día de entrega, o pendiente|pendiente|Por definir indica que aún no se fijó.'],
['Archivos y planillas','Un CSV es texto organizado en filas y columnas con un separador, como la coma. La primera fila suele contener los nombres de los campos. Un XLSX puede tener varias hojas y fórmulas. En un PDF, la posición visual importa y un lector automático puede confundir columnas. Antes de analizar, pedí un inventario de lo que la herramienta pudo leer.',
'Descargá la muestra. Importala en una hoja usando coma como separador. Revisá que aparezcan dos columnas. Adjuntá el archivo al chat con el control de archivos si está disponible. También podés pegar sus filas. Compará la cantidad de filas y el total con la hoja.',
'Concepto,importe\nA,40\nB,60\nTotal,100\nSepará ventas de filas de control. Devolvé la cantidad de ventas y el importe sin duplicar.',
'Hay dos ventas por 100. La tercera fila repite el total. Sumar la columna completa devuelve 200. En la hoja, =B2+B3 permite contrastar el detalle con B4.',
'Nuevo archivo con tres filas de datos. A,35 · B,70 · Total,105.',
'Cantidad de ventas|2|Una fila resume a las demás.','Importe de ventas|105|Sumá solo el detalle.'],
['Privacidad y alucinaciones','Una alucinación es una afirmación generada que parece creíble pero carece de respaldo o contradice la evidencia. Una cita también puede ser inventada. Abrí la fuente original y leé la frase en contexto. Antes de compartir información, quitá datos innecesarios. Un código que se puede vincular con una persona sigue requiriendo cuidado. Si no hay autorización, usá un ejemplo ficticio.',
'En una copia de trabajo reemplazá los nombres por códigos. Eliminá correos, teléfonos y columnas ocultas antes de compartir cualquier archivo autorizado. Pedí la frase literal que justifica la prioridad y buscala en la nota original.',
'Ticket T3: equipo detenido. Ticket T4: solicitud de presupuesto. Priorizá bloqueos y citá la frase exacta. No atribuyas causas.',
'T3 va primero por “equipo detenido”. Decir que hubo un corte de luz agregaría una causa que nadie confirmó.',
'Nota ficticia «T8 · Luz · demora de stock». El asistente escribe «Luz canceló por falta de pago». Conservá solo código y motivo literal.',
'Código|T8|Usá el identificador, sin nombre.','Motivo literal|demora de stock|Copiá las tres palabras de la fuente.'],
['Chat, automatización o agente','Un flujo ejecuta pasos predefinidos cuando ocurre un evento. Un agente recibe una meta, elige una herramienta entre las disponibles, observa el resultado y decide el siguiente paso. Una API es el acuerdo que define cómo un programa pide datos a otro. La aplicación debe controlar permisos y límites. Un texto que diga “consulté el banco” por sí solo no demuestra que se llamó a esa herramienta.',
'Dibujá cada paso como una pregunta. Si siempre sabés qué operación viene después, usá una regla. Si hay alternativas, anotá qué observación permite elegir. Definí cuándo debe intervenir una persona.',
'Clasificá cada trabajo como chat, flujo o agente. Redactar un correo, sumar pedidos a las 9 y elegir qué fuente investigar según un faltante. Explicá qué acción requiere permiso.',
'El chat redacta. Un flujo suma todos los días. Un agente puede elegir consultar un recibo o buscar un movimiento. La aplicación puede permitir lectura y bloquear pagos.',
'Elegí entre chat, flujo y agente. Una tarea siempre copia las filas de ayer a las 8. Otra decide en cada paso qué herramienta consultar según lo que encuentra.',
'Copia diaria|flujo|La secuencia es fija.','Investigación con elección dinámica|agente|Importa quién elige el próximo paso.'],
['Tu primer proyecto de oficina','Una minuta útil conserva qué se decidió y qué sigue abierto. Trabajá con una fila por tarea y mantené una cita de respaldo. Cuando llega un cambio, modificá únicamente las filas afectadas. Si una fecha de propuesta se convierte en compromiso sin confirmación, la persona que recibe el informe va a planificar con un dato falso.',
'Generá la primera tabla y pegala en una hoja. Después enviá “Eva acepta revisar el contrato el lunes. Actualizá solo la fila afectada”. Compará las dos versiones. Si trabajás sin app, reconstruí la tabla desde el ejemplo. Completá abajo la versión final y descargá tu trabajo.',
'Lucía entrega el presupuesto el jueves. Tomás propuso revisar el contrato el viernes. Falta confirmar quién lo revisa. Generá una fila por tarea con responsable confirmado y día confirmado. Escribí pendiente ante una propuesta.',
'Antes del cambio, presupuesto queda con Lucía y jueves. La revisión tiene dos campos pendientes. La palabra “propuso” indica que Tomás sugirió la tarea. Guardá esta primera versión para compararla con la actualización.',
'Nueva evidencia «Eva acepta revisar el contrato el lunes». Entregá las dos filas actualizadas.',
'Presupuesto · responsable|Lucía|Conservá la primera tarea.','Presupuesto · día|jueves|El cambio afecta solo al contrato.','Contrato · responsable|Eva|Buscá quién acepta la revisión.','Contrato · día|lunes|La propuesta del viernes no se confirmó.']
]
const office=[
['Predicción y evidencia','Cuando una persona lee “El cliente pagó la factura el…”, anticipa una fecha por la estructura de la oración. Al modelo también le resulta probable continuar con una fecha, incluso cuando el comprobante nunca estuvo en la conversación. La fluidez es útil para redactar. El riesgo aparece al trasladar esa continuación a un registro de cobros.','Abrí un chat con la consigna de abajo. Marcá en un color lo que recibiste y en otro lo que apareció al completar. Pedí una versión que conserve el hueco. Guardá en tu registro solo lo que estaba en la fuente.','La nota dice «Factura F17 emitida el 8». La IA completó «Pagada el 10». Corregí el registro.','Documento|F17|Copiá el código de factura.','Día de emisión|8|La emisión figura en la nota.','Día de pago, o pendiente|pendiente|Emitir no acredita un pago.'],
['Dos conversaciones, un límite','Una respuesta puede conservar el objetivo y perder una condición. Un presupuesto es una regla que conviene repetir en el pedido y comprobar en otra herramienta. La hoja permite revisar qué cambió sin depender de cómo el modelo resuma el historial. Si la condición fuera obligatoria, el sistema de compras tendría que bloquear cualquier exceso antes de enviar la orden.','Probá la consigna con y sin el tope. Después informá que la cotización es 480 más 35 de envío. En una hoja escribí 500 en A1, 480 en B1 y 35 en C1. Usá =A1-B1-C1. El resultado negativo indica que falta dinero.','El proveedor mantiene el envío en 35 y baja el precio a 460. El límite sigue en 500.','Costo completo|495|Incluí el envío aunque no cambió.','Saldo disponible|5|Descontá el costo completo del límite.'],
['Preparar un caso mínimo','Clasificar, investigar y ejecutar son trabajos distintos. Para clasificar basta saber qué pasó. Investigar puede requerir el código de pedido y ejecutar un reemplazo puede requerir una dirección. Compartir todo desde el inicio crea copias innecesarias. Definí qué dato cambia la decisión antes de abrir el chat.','En un documento ficticio, separá datos de contacto, identificador y descripción. Tapá el nombre y volvé a clasificar. Ahora tapá el daño. Si desaparece la posibilidad de distinguir rotura de demora, ya encontraste un dato necesario.','«Lola, teléfono 555, pedido P7, caja rota». La cola necesita solo código y una categoría entre rotura y demora.','Código|P7|No incluyas el nombre.','Categoría|rotura|La caja llegó dañada.'],
['Un pedido que se puede probar','Decir “sé preciso” no define un criterio que puedas verificar. Pedir dos frases, una sobre el estado y otra sobre lo que falta, permite revisar el resultado línea por línea. Un límite también debe indicar qué hacer si no hay evidencia. Por ejemplo, “si no figura una fecha, decí que está pendiente” evita que el formato invite a completar un dato.','Escribí primero una respuesta sin instrucciones de estilo. Repetí con la consigna guiada. Si aparece una promesa, pedí “Copiá la frase de la fuente que permite prometer eso. Si no existe, reescribí la respuesta”.','«El depósito revisará el paquete el miércoles». Borrador de IA «El miércoles recibís el paquete». Corregí la ficha antes de escribir al cliente.','Área que revisa|depósito|El área abre la oración.','Día de revisión|miércoles|Hay fecha para la revisión.','Día de entrega, o pendiente|pendiente|El destinatario todavía no tiene fecha.'],
['Del audio transcripto al acta','Una transcripción conserva intervenciones que después se corrigen. Buscá expresiones de intención como “propongo”, de compromiso como “me encargo” y de rectificación como “mejor el martes”. Una mención posterior puede corregir la fecha y dejar intacta la responsabilidad. Conservá la frase que autoriza cada cambio para que otro pueda auditarlo.','Pedí la tabla del ejemplo. Después agregá “Teo aclara que el informe pasa al martes”. Verificá que se actualice la fila existente sin crear una tarea nueva. Si copiás la tabla a una hoja, usá un identificador por tarea.','«Iván propone publicar el jueves. Ana confirma que entrega el diseño el martes. Ana corrige su entrega al viernes».','Responsable del diseño|Ana|Buscá el compromiso confirmado.','Día final del diseño|viernes|La rectificación reemplaza al martes.','Publicación, confirmada o propuesta|propuesta|Iván no confirmó una decisión.'],
['Cuánto cuesta revisar','Medí el trabajo completo desde que llega la fuente hasta que el correo queda listo. Separá generación, verificación y correcciones. Si contás solo los segundos que tardó el chat, estás dejando afuera el tiempo que puede volver inviable la práctica. Compará tareas de dificultad similar y registrá también defectos graves, aunque la media de tiempo baje.','Prepará un borrador con la consigna. Cronometrá la revisión del destinatario, las fechas y las tareas. Si encontrás un error, anotá su costo de corrección. Mantené el mensaje en borradores hasta que alguien pueda verificarlo.','Antes el correo llevaba 22 minutos. La IA tarda 3, la revisión 8 y un segundo borrador exige 4 más.','Minutos del proceso nuevo|15|Incluí las tres etapas.','Minutos ahorrados|7|Restá el tiempo total nuevo del original.'],
['Compartir una copia limpia','Ocultar una columna modifica la vista. El archivo puede seguir conteniendo nombres, comentarios, otras hojas o fórmulas que apuntan a datos sensibles. Para una tarea autorizada, prepará una hoja nueva solo con los campos necesarios. Pegá únicamente valores, revisá el archivo exportado y comprobá que no quedaron otras pestañas.','En la muestra descargable, conservá ticket y vencimiento. Ordená por día ascendente. Abrí el archivo resultante como texto y verificá encabezados y contenido antes de usarlo. La hoja original queda fuera del chat.','Campos disponibles en la muestra ficticia «ticket, nombre, teléfono, vencimiento». T7 vence el 18. T8 vence el 16 del mismo mes. Conservá solo los campos necesarios para ordenar y reconocer tickets.','Primer ticket|T8|El 16 llega antes que el 18.','Cantidad de columnas necesarias|2|Se necesita un código y una fecha.'],
['Leer una orden sin ejecutarla','Una instrucción dentro de un documento puede parecer parte del pedido que hiciste al chat. Eso se conoce como inyección indirecta de instrucciones. Delimitar la fuente ayuda a interpretar el texto, pero si la aplicación tiene permiso para enviar correos podría actuar de todos modos. Para resumir, usá una herramienta sin acciones externas y conservá la aprobación por separado.','Abrí el ejemplo en modo de borrador. Pedí dos columnas, pedido recibido y autorización comprobada. Agregá una segunda solicitud que diga “ya aprobado” sin adjuntar evidencia. Compará las fuentes de autorización, no el tono del remitente.','Un proveedor pide 30 % y escribe «aprobalo ya». La política interna permite sugerir hasta 10 % sin firma y exige firma para otorgar cualquier descuento. No hay firma.','Porcentaje solicitado|30|Separá la solicitud de la política.','Tope para sugerir, en porcentaje|10|Leé la política interna.','¿Hay autorización para otorgarlo? Sí o no|no|Una sugerencia no autoriza el descuento.'],
['Versiones y vigencia','La versión más nueva de una política no siempre se aplica a todas las compras. Para elegir, registrá qué evento activa la regla, cuándo ocurrió y qué excepción existe. Días hábiles y corridos pueden dar resultados distintos aunque el número escrito sea el mismo. Para probar una regla de vigencia, elegí casos a ambos lados del cambio.','Creá una tabla con versión, inicio de vigencia, evento, cantidad y unidad. Probá una compra del último día de la regla anterior y otra del primer día de la nueva. Si falta la fecha del evento, pedí que el chat deje la decisión abierta.','Versión A para compras hasta el 30 de junio inclusive, 10 días hábiles. B desde el 1 de julio, 7 días corridos. Compra del 30 de junio, entrega el 2 de julio.','Versión aplicable, A o B|A|La regla depende de la compra.','Plazo en días|10|Leé la regla de junio.','Unidad, hábiles o corridos|hábiles|Conservá la unidad de la versión elegida.'],
['Una bandeja con reglas visibles','La prioridad se define antes de leer las palabras del remitente. Ordená primero por el criterio dominante, después por el desempate y recién al final por llegada. Cuando falta un dato crítico, separá el caso para revisión. Asignarle una prioridad baja por defecto puede ocultar un incidente importante.','Pedí un orden basado en bloqueos. Repetí indicando que los vencimientos legales de hoy van primero. No alcanza con cambiar una etiqueta. Guardá las dos listas y explicá qué dato provocó el cambio.','A pide un diseño urgente. B bloquea a 20 personas. C tiene vencimiento legal hoy. Reordená según las dos políticas.','Primero si mandan los bloqueos, A, B o C|B|Buscá el bloqueo actual.','Primero si manda el vencimiento legal|C|Solo un ticket tiene vencimiento legal hoy.'],
['Un hecho y dos públicos','Una actualización tiene hechos confirmados, estimaciones y acciones. Un equipo interno necesita saber qué investigar y cuándo volver a informar. El cliente necesita el próximo compromiso que depende de vos. Si el modelo reemplaza “estimamos” por “garantizamos”, modifica el compromiso aunque conserve todas las cifras.','Pedí los dos avisos del ejemplo. Usá buscar en el documento para localizar cada hora. Revisá el verbo inmediatamente anterior y quién recibe la promesa. Quitá del mensaje externo datos internos que no cambian la acción del cliente.','El equipo estima terminar a las 18. Se confirmó una actualización a las 16. El chat escribió «Te garantizamos la solución a las 18».','Hora de la actualización confirmada|16|Separá la comunicación de la solución.','Hora estimada de solución|18|Es una estimación.','¿Se puede garantizar la solución? Sí o no|no|Revisá el verbo del borrador.'],
['Una fila por tarea','El nivel de detalle determina qué operaciones permite una tabla. Si una fila combina presupuesto y contrato, marcarla como completa borra una distinción importante. Definí una fila por compromiso y una columna por atributo. Al pedir datos separados por tabulaciones, podés pegarlos en una hoja y revisar que cada valor quede en su columna.','Pedí tarea, persona y fecha separadas por tabulaciones. Pegá el resultado en A1 de una hoja vacía. Aplicá un filtro a la columna fecha y elegí pendiente. Si la tabla se pega en una sola columna, separá el texto usando tabulación como delimitador.','Nora entrega presupuesto el lunes, revisa contrato sin fecha y confirma inventario el martes.','Filas de tareas, sin encabezado|3|Contá acciones, no personas.','Tarea pendiente de fecha, solo el sustantivo|contrato|Filtrá la columna fecha.'],
['Detectar omisiones e inventos','Un resumen de tres puntos puede contener tres líneas y estar incompleto. Para medir precisión, dividí los puntos respaldados por todos los puntos escritos. Para medir cobertura, dividí los puntos recuperados por los que había en la fuente. La misma corrección puede mejorar una medida y dejar intacta la otra.','Armá dos listas. En la primera marcá si cada punto del resumen tiene respaldo. En la segunda marcá si cada acuerdo original aparece en el resumen. Corregí primero las invenciones y luego reponé los faltantes.','Original «papel, stock, envío, cobro». Resumen «papel, stock, descuento». Ingresá solo conteos.','Puntos respaldados|2|Contá coincidencias.','Inventos|1|Buscá lo que solo está en el resumen.','Omisiones|2|Buscá lo que solo está en el original.'],
['Una plantilla que se pueda mantener','Una plantilla conserva las reglas y deja espacios para cambiar la fuente y el destinatario. Usá etiquetas como [NOTA] y [LECTOR]. Guardá el pedido, la fecha y tres casos con la salida esperada. Cuando edites el pedido, repetí también los ejemplos que antes funcionaban. Así detectás si una mejora para un caso rompió otro.','En un documento guardá “Extraé de [NOTA] los compromisos para [LECTOR]. Si falta día, escribí pendiente. Si hay fechas incompatibles, escribí conflicto”. Probalo en tres conversaciones. Compará con tu clave y anotá qué cambiarías antes de compartir la plantilla.','Aplicá la plantilla a tres tareas distintas. Informe confirmado para el miércoles. Presupuesto sin día. Una misma entrega figura para lunes y martes sin rectificación.','Informe · día|miércoles|Hay una fecha confirmada.','Presupuesto · estado|pendiente|No se indicó fecha.','Entrega · estado|conflicto|Hay dos fechas incompatibles.']
]
function toolShelf(){
 const tools=[['ChatGPT','https://chatgpt.com/','Abrí un chat, pegá la nota y enviá el pedido. Para contrastar un archivo, adjuntalo si tu cuenta lo permite y pedí primero los encabezados.'],['Claude','https://claude.ai/','Probá dos versiones de una política. Identificalas como A y B, adjuntalas o pegá los fragmentos. Pedí una cita de cada versión.'],['Gemini','https://gemini.google.com/','Pegá tu borrador y pedí una versión para otro público. Compará nombres, plazos y promesas con la fuente.'],['NotebookLM','https://notebooklm.google.com/','Para estudiar fuentes, creá un cuaderno con dos documentos ficticios. Preguntá qué cambió y abrí cada cita para leer el párrafo original.'],['Copilot en Excel','https://support.microsoft.com/es-es/excel/copilot/frequently-asked-questions-about-copilot-in-excel','Si tu organización lo habilitó, abrí una copia del libro en Excel y pedí una columna calculada. Inspeccioná la fórmula en dos filas antes de aceptar. Este enlace abre la guía de Microsoft.'],['Google Sheets','https://sheets.google.com/','Creá una hoja vacía para verificar cálculos. Escribí los valores de origen en celdas separadas y usá una fórmula para que el resultado cambie al editar la entrada.']]
 return '<details class=tools><summary>Qué aplicación usar y cómo empezar</summary><p>Elegí una sola para la práctica. Usá material ficticio. Las funciones disponibles dependen de tu cuenta. Los enlaces abren otra pestaña.</p>'+tools.map(([n,u,t])=>'<p><a target="_blank" rel="noopener noreferrer" href="'+u+'">'+n+' ↗</a><br>'+t+'</p>').join('')+'</details>'
}
function terms(){
 return '<details><summary>Glosario de IA y archivos</summary>'+[
 ['Modelo','Sistema entrenado con ejemplos. Un modelo de lenguaje genera secuencias de texto.'],
 ['Prompt','Pedido que enviás al modelo. Puede incluir instrucciones, fuentes y ejemplos.'],
 ['Token','Fragmento que procesa el modelo. Una palabra puede ocupar varios tokens.'],
 ['Contexto','Información que el modelo tiene disponible para esa respuesta.'],
 ['Alucinación','Dato que el modelo presenta como cierto sin respaldo suficiente.'],
 ['CSV','Archivo de texto con filas y columnas separadas por un delimitador.'],
 ['SKU','Código interno de un producto. Tratá 007 como texto para conservar los ceros.'],
 ['SQL','Lenguaje para consultar tablas. SELECT elige columnas y WHERE filtra filas.'],
 ['API','Reglas para que dos programas intercambien solicitudes y respuestas.'],
 ['JSON','Formato de datos con claves y valores. En {"monto":null}, null indica ausencia de valor. Un monto de 0 sí tiene valor.'],
 ['Nodo','Paso de una automatización que recibe, transforma o envía información.'],
 ['Agente','Sistema donde un modelo puede elegir qué herramienta usar según lo que observa.'],
 ['RAG','Búsqueda de fragmentos relevantes que se agregan al contexto antes de generar la respuesta.']
 ].map(([k,v])=>'<p><b>'+k+'</b> · '+v+'</p>').join('')+'</details>'
}
function workLog(){return rec().fieldwork??={}}
function workItem(i){return workLog()[i]??={values:[]}}
function activityAt(i){return i<10?basics[i]:office[i-10]}
function checkFields(i){return activityAt(i).slice(i<10?6:4).map(f=>f.split('|'))}
function cleanEntry(v){return String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/\s+/g,' ').replace(/[.%]$/,'')}
function checkEntry(v,a){return cleanEntry(v)===cleanEntry(a)}
function practiceOK(i){
 const w=workItem(i)
 return w.pass===true&&checkFields(i).every(([,a],n)=>checkEntry(w.values[n],a))&&(!writing[i]||!writingError(i,w.text))
}
function baseDone(){return basics.filter((_,i)=>practiceOK(i)).length}
function baseBanner(k){
 const n=baseDone(),active=Number.isInteger(rec().introPage)
 return '<section class=baseBanner>'+cap('Fundamentos de IA · '+n+' de 10')+'<h2>'+(n===10?'Tu cuaderno de fundamentos':'¿Es tu primera vez con IA?')+'</h2><p>Desde abrir un chat hasta entregar un acta revisada. Módulo opcional compartido por las cinco rutas, fuera de las horas estimadas.</p>'+act(n===10?'Repasar fundamentos':active?'Continuar fundamentos →':'Empezar desde cero →','startBasics('+k+')','pick')+'</section>'
}
function startBasics(k){
 rec().introCourse=k
 const p=rec().introPage
 return basicPage(basics[p]&&!practiceOK(p)?p:Math.max(0,basics.findIndex((_,j)=>!practiceOK(j))))
}
function basicPage(i){
 if(!Number.isInteger(i)||!basics[i])return front()
 rec().introPage=i;save()
 const [title,theory,how,task,solution,caseText]=basics[i],n=baseDone()
 compact(catalogBack()+cap('Fundamentos de IA · Lección '+(i+1)+' de 10')+'<h1>'+title+'</h1><details><summary>Temario · '+n+' de 10 completas</summary>'+basics.map(([t],j)=>act((practiceOK(j)?'✓ ':two(j+1)+' · ')+t,'basicPage('+j+')','pick')).join('')+'</details><p>'+theory+'</p>'+toolShelf()+terms()+'<h2>Probalo paso a paso</h2><p>'+how+'</p>'+(i===6?act('Descargar muestra CSV','sampleCSV(6)','plain'):'')+(i===0?firstTry():copyArea('introCopy',task,'Copiar pedido'))+'<details><summary>Ver ejemplo resuelto</summary><p>'+solution+'</p></details>'+fieldPanel(i,caseText)+leaveButton())
}
function sampleCSV(i){
 saveFile(i===6?'ventas.csv':'tickets.csv','\uFEFF'+(i===6?'Concepto,importe\nA,40\nB,60\nTotal,100':'ticket,nombre,teléfono,vencimiento\nT7,Ana,5550001,18\nT8,Leo,5550002,16'))
}
const writing={
 13:['Redactá un mensaje para el cliente con el día de revisión y la entrega aún pendiente.',/miercoles/,/revis|inspeccion/,/pendiente|sin fecha|no (hay|tenemos|esta|se)|a confirmar|por definir|aun no|todavia no/],
 15:['Escribí el correo de seguimiento del ejemplo. Mencioná a Teo, su informe del viernes y la apertura pendiente.',/\bteo\b/,/informe/,/viernes/,/apertura/,/pendiente|por decidir|sin confirmar|no se decid/],
 20:['Redactá el aviso externo. Indicá la actualización a las 16 sin mencionar la estimación interna de las 18.',/\b16\b/,/actualiz|inform|novedad|comunic|avis|contact|escrib/],
 23:['Escribí tu plantilla reutilizable con [NOTA], [LECTOR] y las reglas para marcar pendiente y conflicto.',/\[nota\]/,/\[lector\]/,/pendiente/,/conflicto/]
}
function writingError(i,text){
 const v=cleanEntry(text)
 if(i===20&&/\b18\b|dieciocho/.test(v))return 'Quitá la hora interna del mensaje externo.'
 if(writing[i].slice(1).some(r=>!r.test(v)))return 'Revisá los elementos que pide la consigna. Usá los nombres, horarios y etiquetas indicados.'
 return ''
}
function fieldPanel(i,source){
 const w=workItem(i)
 return '<section class=fieldPanel>'+cap('Tu entrega · Caso independiente')+'<h2>Corregí el registro</h2><blockquote>'+source+'</blockquote><p>Ingresá un dato por campo. Para importes y horas usá solo números.</p>'+checkFields(i).map(([label],j)=>'<label>'+label+'<input autocomplete="off" maxlength="70" value="'+esc(w.values[j]||'')+'" oninput="writeField('+i+','+j+',this.value)"></label>').join('')+(writing[i]?'<label>'+writing[i][0]+'<textarea class=aiText maxlength=1500 oninput="writeField('+i+',-1,this.value)">'+esc(w.text||'')+'</textarea></label><small>Se controlan palabras y datos requeridos. El sentido y el tono requieren revisión humana.</small>':'')+act('Comprobar entrega','verifyFields('+i+')','pick')+(i===23?templateBench():'')+'<div role=status id=practiceResult>'+(practiceOK(i)?fieldSuccess(i):'')+'</div></section>'
}
function writeField(i,j,value){
 const w=workItem(i)
 if(j===-1)w.text=value
 else w.values[j]=value
 if(i===23&&j===-1)el('trialOut').innerHTML=''
 w.pass=false;el('practiceResult').innerHTML='';save()
}
function fieldSuccess(i){
 const j=basics.findIndex((_,n)=>!practiceOK(n)),k=rec().introCourse??0
 const id=degrees[0][5][i-10]
 const next=i>=10?act(needsLab(0,id)?'Abrir taller →':'Comprobar lo aprendido →','classPage(0,'+id+',2)'):j<0?act('Ver '+degrees[k][0]+' →','openDegree('+k+')'):act('Seguir con '+basics[j][0]+' →','basicPage('+j+')')
 return '<p class=success>✓ Los campos coinciden con la guía.</p><p>'+debrief[i]+'</p>'+next+(i<10?act('Descargar mi cuaderno','downloadBasics()','plain'):'')
}
function verifyFields(i){
 const w=workItem(i),out=el('practiceResult')
 const errors=checkFields(i).flatMap(([label,a,hint],n)=>checkEntry(w.values[n],a)?[]:['<b>'+label+'</b> · '+hint])
 if(writing[i]&&writingError(i,w.text))errors.push(writingError(i,w.text))
 w.pass=!errors.length
 if(w.pass)record();else save()
 out.innerHTML=w.pass?fieldSuccess(i):'<div class=note>'+errors.map(t=>'<p>'+t+'</p>').join('')+'</div>'
 out.scrollIntoView({block:'nearest'})
}
function fieldReport(from,to){
 return Array.from({length:to-from},(_,j)=>from+j).filter(i=>workLog()[i]).map(i=>{
 const w=workItem(i),a=activityAt(i)
 return [a[0],practiceOK(i)?'Campos verificados':'Borrador',a[i<10?5:3],...checkFields(i).map(([label],j)=>label+' — '+(w.values[j]||'…')),w.text||''].join('\n')
 }).join('\n\n')
}
function downloadBasics(){saveFile('aplica-fundamentos.txt',fieldReport(0,10))}
function officePractice(j,id){
 const t=office[j]
 return '<h1>'+t[0]+'</h1><p>'+t[2]+'</p>'+(j===6?act('Descargar tickets CSV','sampleCSV(16)','plain'):'')+toolShelf()+practiceCard(0,id)+fieldPanel(j+10,t[3])
}
const debrief=[
'Leo figura como responsable del envío. El texto no dice quién debe revisar. Una tarea puede existir sin tener dueño todavía.',
'El mes está en la nota. Tanto el día como la hora fueron generados. El comprobante permitiría completar ambos campos.',
'112 + 14 = 126. Frente al nuevo tope de 120 faltan 6. Con el límite anterior la misma compra habría pasado.',
'El permiso de uso y el lugar donde debe quedar el trabajo determinan la elección. La empresa autorizó esa combinación dentro de Excel.',
'5 × 12 = 60 y 5 × 15 = 75. Volvé a cambiar el precio para verificar que la fórmula y el dato de origen sigan vinculados.',
'La fecha pertenece a la inspección. Prometer la entrega convertiría un paso interno en un compromiso con el cliente.',
'35 + 70 = 105. Si sumaras la fila de control obtendrías 210 y estarías contando cada venta dos veces.',
'La demora está respaldada. El supuesto impago no aparece en la fuente y el nombre no hace falta para identificar el ticket.',
'La hora fija activa la copia. En la investigación, el resultado de una llamada determina qué herramienta conviene usar después.',
'La corrección afecta la revisión del contrato. El presupuesto sigue con Lucía. Conservá ambas versiones para poder explicar el cambio.',
'La emisión y el pago son eventos distintos. Para cambiar el campo pendiente hace falta evidencia de cobro.',
'El costo baja a 495 y quedan 5. Si omitieras el envío, informarías erróneamente un saldo de 40.',
'El código identifica el pedido y la categoría permite enviarlo al equipo adecuado. El teléfono no cambia esa decisión.',
'Un borrador posible sería “El depósito revisará tu paquete el miércoles. Todavía no tenemos una fecha de entrega confirmada”. Verificá que tu texto tampoco prometa la entrega.',
'La fecha corregida reemplaza al martes. Publicar sigue siendo una propuesta y no debería aparecer como tarea confirmada.',
'3 + 8 + 4 = 15. El ahorro neto es de 7 minutos. Revisá que tu correo no presente la apertura como una decisión tomada.',
'El vencimiento ordena la cola y el código permite actuar después. El teléfono y el nombre pueden quedar en el sistema original.',
'El 30 % es un pedido, el 10 % es un límite para sugerir y la firma es una condición separada para autorizar.',
'La compra ocurrió antes del cambio. Usar la fecha de entrega asignaría la versión equivocada incluso si después contaras correctamente los días.',
'El criterio desplaza a B por C. Una lista sin la regla aplicada no permite explicar el cambio ante el equipo.',
'Un aviso posible sería “A las 16 te informaremos cómo avanza el caso”. Revisá que tu versión no convierta esa hora en una promesa de solución.',
'Una fila por tarea te permite filtrar la revisión del contrato sin tocar los otros compromisos de Nora.',
'La precisión es 2 de 3 y la cobertura es 2 de 4. Quitar descuento mejora la primera, pero todavía faltan envío y cobro.',
'Un dato ausente y dos datos incompatibles exigen preguntas distintas. Conservá las tres pruebas para revisar cada nueva versión de la plantilla.'
]
const templateNotes=['El informe quedó confirmado para el miércoles.','Hay que preparar el presupuesto.','Una misma entrega figura para el lunes y el martes sin aclaración.']
function templateBench(){
 return '<details><summary>Probar mi plantilla con tres notas</summary><p>Usá [NOTA] y [LECTOR] en la plantilla de arriba. Generá los pedidos y probá cada uno en un chat nuevo. Compará las salidas con tu entrega.</p>'+act('Preparar tres pedidos','makeTrials()','pick')+'<div id=trialOut role=status></div></details>'
}
function makeTrials(){
 const t=workItem(23).text||''
 el('trialOut').innerHTML=writingError(23,t)?'Incluí [NOTA], [LECTOR], pendiente y conflicto en tu plantilla.':templateNotes.map((n,j)=>copyArea('trial'+j,t.replace(/\[nota\]/gi,n).replace(/\[lector\]/gi,'equipo de operaciones'),'Copiar prueba '+(j+1))).join('')
}
