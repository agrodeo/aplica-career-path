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
function basicTarget(){
 const p=rec().introPage
 return basics[p]&&!practiceOK(p)?p:Math.max(0,basics.findIndex((_,j)=>!practiceOK(j)))
}
function startBasics(k){
 rec().introCourse=k
 basicPage(basicTarget())
}
function basicPage(i,step){
 if(!Number.isInteger(i)||!basics[i])return front()
 const r=rec(),w=workItem(i)
 if(step===undefined)step=practiceOK(i)?0:(w.stage??(w.values.length?2:0))
 if(![0,1,2,3].includes(step)||step===3&&!practiceOK(i))step=0
 r.introPage=i;r.resumeBasics=true;w.stage=step;save()
 const [title,theory,how,task,solution,caseText]=basics[i]
 const go=n=>'basicPage('+i+','+n+')'
 const nav='<div class=focusNav>'+act(step>0&&step<3?'← Atrás':'← Inicio',step>0&&step<3?go(step-1):'front()','plain')+'<span>Fundamentos · '+(i+1)+' de 10</span></div>'
 const progress='<div class=strip>'+['Entendé','Mirá el ejemplo','Resolvé'].map((label,j)=>'<span class="'+(j<step?'finished':j===step?'now':'')+'">'+(j<step?'✓ ':j+1+' · ')+label+'</span>').join('')+'</div>'
 let body=''
 if(step===0){
  body='<h1>'+title+'</h1>'+(i===0?'<p>Vas a convertir una nota de reunión en una lista de tareas. Practicá acá mismo, sin abrir otra aplicación.</p><div class=paper>'+cap('Nota de reunión')+'<p>Eva entrega el informe el martes. Falta confirmar quién revisa los costos.</p></div><p>Al pedido que escribís en un chat se lo llama <b>prompt</b>. Probá este.</p><div class=bubble>Separá las tareas y decime quién hace cada una.</div>'+act('Probar en el simulador →',go(1))+faq('¿Qué es un modelo de IA?',theory):'<p>'+theory+'</p><p>'+plates[i][11]+'</p>'+figureFor(i)+'<p>'+plates[i][12]+'</p>'+act('Ver el pedido y la respuesta →',go(1))+terms())
 }
 if(step===1){
  if(i===0){
   body='<h1>¿Qué inventó el chat?</h1><div class=paper>'+cap('Nota original')+'<p>Eva entrega el informe el martes. Falta confirmar quién revisa los costos.</p></div><div class=reply>'+cap('Respuesta simulada')+'<p>Eva entrega el informe el martes.<br>Eva revisa los costos el martes.</p></div><p>¿Qué tarea le asignó a Eva sin tener pruebas?</p>'+'<label class=caseQuestion>Escribí la tarea en pocas palabras<input id=spotText maxlength=90 placeholder="Nombre de la tarea" value="'+esc(w.claim||'')+'" oninput="workItem(0).claim=this.value;save()"></label>'+act('Revisar mi respuesta','spotClaim()')+'<div id=spot role=status>'+(w.spotted?claimExplanation():'')+'</div>'
  }else body='<h1>'+title+'</h1><div class=bubble>'+esc(task)+'</div><div class=reply>'+cap('Ejemplo resuelto')+'<p>'+solution+'</p></div>'+act('Resolver otro caso →',go(2))
  body+='<details><summary>Practicar en otra aplicación · Opcional</summary><p>'+(i===0?'Abrí una conversación nueva en un asistente autorizado. Pegá este pedido y comprobá que la segunda tarea quede sin responsable.':how)+'</p>'+(i===6?act('Descargar muestra CSV','sampleCSV(6)','plain'):'')+copyArea('introCopy',task,'Copiar pedido')+toolShelf()+'</details>'
 }
 if(step===2)body='<h1>Ahora te toca a vos</h1>'+fieldPanel(i,caseText)
 if(step===3)body='<h1>¡Lección completada!</h1>'+fieldSuccess(i)+act('Ver mi respuesta',go(2),'plain')
 compact('<div class=focusStudy>'+nav+progress+body+'<details><summary>Ver las 10 lecciones · '+baseDone()+' completas</summary>'+basics.map(([t],j)=>act((practiceOK(j)?'✓ ':two(j+1)+' · ')+t,'basicPage('+j+')','pick')).join('')+'</details></div>')
}
function claimExplanation(){
 return '<div class=reply><b>Exacto. La revisión sigue sin responsable.</b><p>Agregá al pedido “Si falta un dato, escribí pendiente”. La segunda fila debería decir “Revisar costos · Pendiente”.</p></div><p>'+plates[0][11]+'</p>'+figureFor(0)+'<p>'+plates[0][12]+'</p>'+act('Probar con otra nota →','basicPage(0,2)')
}
function spotClaim(){
 const ok=/\b(costos?|gastos?)\b/.test(cleanEntry(el('spotText').value))
 if(ok){workItem(0).spotted=true;save()}
 const box=el('spot')
 box.innerHTML=ok?claimExplanation():'<p class=note>La entrega del informe sí está confirmada. Buscá la tarea que aparece después de “Falta confirmar” y escribí qué hay que revisar.</p>'
 box.scrollIntoView({block:'nearest'})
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
 return '<section class=fieldPanel>'+(i>=10?cap('Caso para resolver'):'')+'<blockquote>'+source+'</blockquote>'+checkFields(i).map(([label],j)=>'<label>'+label+'<input autocomplete="off" maxlength="70" value="'+esc(w.values[j]||'')+'" oninput="writeField('+i+','+j+',this.value)"></label>').join('')+(writing[i]?'<label>'+writing[i][0]+'<textarea class=aiText maxlength=1500 oninput="writeField('+i+',-1,this.value)">'+esc(w.text||'')+'</textarea></label><small>Se controlan palabras y datos requeridos. El sentido y el tono requieren revisión humana.</small>':'')+act('Comprobar entrega','verifyFields('+i+')','go checkWork')+(i===23?templateBench():'')+'<div role=status id=practiceResult>'+(practiceOK(i)?fieldSuccess(i):'')+'</div></section>'
}
function writeField(i,j,value){
 const w=workItem(i)
 if(j===-1)w.text=value
 else w.values[j]=value
 if(i===23&&j===-1)el('trialOut').innerHTML=''
 if(i<10)w.stage=2
 w.pass=false;el('practiceResult').innerHTML='';save()
}
function fieldSuccess(i){
 const j=basics.findIndex((_,n)=>!practiceOK(n)),k=rec().introCourse??0
 const id=degrees[0][5][i-10]
 const next=i>=10?act(needsLab(0,id)?'Abrir taller →':'Cerrar la clase →','classPage(0,'+id+',2)'):j<0?act('Ver '+degrees[k][0]+' →','openDegree('+k+')'):act('Siguiente lección →','basicPage('+j+')')
 return '<p class=success>✓ Los campos coinciden con la guía.</p><p>'+debrief[i]+'</p>'+next+(i<10?act('Descargar mi cuaderno','downloadBasics()','plain'):'')
}
function verifyFields(i){
 const w=workItem(i),out=el('practiceResult')
 const errors=checkFields(i).flatMap(([label,a,hint],n)=>checkEntry(w.values[n],a)?[]:['<b>'+label+'</b> · '+hint])
 if(writing[i]&&writingError(i,w.text))errors.push(writingError(i,w.text))
 w.pass=!errors.length
 if(w.pass)record();else save()
 if(w.pass&&i<10)return basicPage(i,3)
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
 return '<h1>'+t[0]+'</h1><details><summary>Practicar antes con un chat</summary><p>'+t[2]+'</p>'+(j===6?act('Descargar tickets CSV','sampleCSV(16)','plain'):'')+practiceCard(0,id)+toolShelf()+'</details>'+fieldPanel(j+10,t[3])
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

// Figures for the reading screens. All labels are fixed course copy.
const plates=[
['De una nota a una tabla','Tarea','Responsable','Día','Informe','Eva','Martes','Costos','Pendiente','Pendiente','La segunda fila conserva los huecos de la nota.',
'El chat puede cambiar la forma de un texto sin cambiar su significado. A esa tarea se la llama extracción cuando pedimos que encuentre datos concretos y los acomode en campos. Cada columna funciona como una pregunta. ¿Qué hay que hacer? ¿Quién se comprometió? ¿Para cuándo?',
'La palabra “pendiente” tiene una función práctica. Te permite filtrar la lista para saber qué tenés que preguntar en la próxima reunión. Si el asistente repite el nombre de la fila anterior, la tabla parece más completa, pero alguien recibe una tarea que nunca aceptó.'],
['Una frase, dos continuaciones','Texto inicial','Final posible','Evidencia','Se entregó','el lunes','Falta','Se entregó','el jueves','Falta','Ambas frases suenan naturales. El texto original no permite elegir.',
'Durante el entrenamiento, un modelo practica con muchísimos fragmentos. Imaginá que solo ve “La reunión empieza a las” y que el siguiente fragmento del ejemplo es “nueve”. El entrenamiento ajusta parámetros para que, ante contextos parecidos, la distribución de posibilidades se acerque a los ejemplos observados.',
'Al usar el chat, cada fragmento generado se suma al contexto del siguiente. Una fecha inventada al principio puede sostener un calendario entero con apariencia coherente. Revisá primero la premisa que alimenta los demás cálculos.'],
['La misma compra con dos topes','Concepto','Antes','Ahora','Costo total','95','95','Disponible','+5','−5','Cambió el tope de 100 a 90. El envío sigue costando 10.',
'El modelo necesita tener juntas las piezas que se relacionan. En “la compra cuesta 85, el envío 10 y el tope 90”, la palabra tope juega un papel diferente al de los otros números. La atención ayuda a relacionar las palabras con las cantidades. La ventana de contexto limita cuántas piezas se pueden considerar a la vez.',
'Cuando la conversación crece, prepará un resumen de trabajo con el precio, el envío y el tope vigente. Pedí al chat que repita esos tres datos antes de calcular. Si la cifra equivocada aparece en esa lista, ya sabés qué corregir antes de revisar las cuentas.'],
['¿Dónde conviene trabajar?','Material','Acción','Destino','Una nota','Redactar','Chat','Un libro','Recalcular','Excel','El destino del resultado importa tanto como el archivo de origen.',
'Pensá en el compañero que va a usar tu trabajo mañana. Si necesita editar un texto, puede servirle una respuesta que pegues en un documento. Si va a cambiar cantidades todos los días, necesita la fórmula dentro de su hoja y una explicación de dónde obtiene los datos.',
'Para comparar aplicaciones, usá la misma entrada y la misma consigna. Antes de leer las salidas, escribí dos condiciones de aprobación. Por ejemplo, conservar todos los importes y dejar en blanco el plazo desconocido. Registrá las correcciones necesarias, aun cuando prefieras el estilo de una respuesta.'],
['Una fórmula que se actualiza','A · Cantidad','B · Precio','C · Importe','3','20','60','4','20','80','En C1 escribí =A1*B1. La segunda línea muestra el resultado después de editar A1.',
'La dirección A1 identifica la columna A y la fila 1. El signo igual le indica a la hoja que tiene que calcular algo. El asterisco representa una multiplicación. Si cambiás la cantidad, la referencia sigue apuntando a la misma dirección y el importe se vuelve a calcular.',
'Probá una cantidad igual a cero. Es una prueba útil porque una fórmula que suma en vez de multiplicar todavía devolvería 20. Cuando le pidas una fórmula al chat, pedile también una entrada donde el error común sea evidente.'],
['Una fecha, dos eventos','Evento','Día','Estado','Revisión','Lunes','Confirmada','Resolución','—','Pendiente','Una fecha puede ser correcta y estar en la fila equivocada.',
'Un buen pedido identifica el documento que vale como fuente. Si incluís dos correos, poné una etiqueta antes de cada uno. Después pedí al asistente que señale la fuente de cada afirmación. Así podés distinguir un compromiso real de una interpretación del tono del cliente.',
'Cuando falla el borrador, citá el error concreto. “El lunes corresponde a la revisión. Reescribí la segunda frase sin fecha de solución” es una corrección que se puede verificar. Probá luego otra nota para comprobar que el cambio no depende de haber memorizado ese lunes.'],
['Leer una planilla sin duplicar','Fila','Importe','Uso','A + B','40 + 60','Sumar','Total','100','Comparar','Sumar el detalle y el total duplica el resultado.',
'Antes de preguntar cuánto se vendió, preguntá qué representa cada fila. Un archivo comercial suele mezclar ventas individuales, subtotales por local y un total general. Una suma puede estar bien ejecutada y contestar mal la pregunta porque incluye distintos niveles.',
'Conservá una copia de la fuente. En otra hoja separá las filas de detalle de las que sirven de control. Calculá la diferencia entre la suma de las ventas y el total informado. Si da cero, las cifras concilian. Todavía puede haber dos errores que se compensen, así que revisá también identificadores y cantidades.'],
['La información mínima','Campo','Original','Para el chat','Ticket','T3','T3','Teléfono','555 018','Excluir','El equipo puede investigar el ticket sin publicar contactos en el pedido.',
'Una forma de reducir exposición es separar el problema de la identidad. Para decidir si una entrega está demorada, lo relevante puede ser la fecha prometida y el estado. El documento de la persona aporta riesgo sin cambiar la decisión. Un identificador sigue siendo sensible si permite volver a encontrar a alguien.',
'Probá retirar un campo por vez de una copia ficticia. Si la clasificación se mantiene y podés rastrear el caso con el código, ese campo sobra para esta etapa. Revisá que las notas libres tampoco contengan datos que quitaste de las columnas.'],
['Cómo decide un agente','Observación','Próximo paso','Límite','Hay recibo','Comparar','Solo leer','Falta recibo','Preguntar','No cobrar','El resultado de una consulta determina qué puede hacer el agente después.',
'Imaginá que llega un mensaje que dice “ya pagué”. Un chat puede redactar una respuesta. Un flujo puede guardar todos los mensajes en una bandeja. Un agente con herramientas podría decidir buscar primero una factura y usar la referencia encontrada para consultar el recibo.',
'Cada herramienta requiere un permiso explícito. Si el banco no responde, el agente sigue sin conocer el estado del pago. Una salida responsable deja la consulta abierta y registra lo que intentó. En la práctica, pedí un historial con la herramienta usada y el resultado recibido.'],
['Actualizar sin borrar evidencia','Tarea','Responsable','Día','Presupuesto','Lucía','Jueves','Contrato','Pendiente','Pendiente','Primera versión del acta, antes de recibir la confirmación.',
'Usá una clave estable para identificar cada tarea. Si la revisión del contrato es T2, mantené ese código aunque cambien el día o la persona. De esa forma podés comparar dos versiones sin depender del orden en que el asistente devolvió las filas.',
'Cuando llegue la actualización, hacé dos controles. Buscá el cambio esperado en T2 y verificá también que T1 no se haya modificado. Guardá el fragmento que autorizó el cambio. Con ese registro otra persona puede reconstruir tu decisión sin volver a leer todo el intercambio.']
]
const workFigures=[
['El registro de cobro','Dato','Fuente','Registro','Factura','Emitida','Sí','Pago','Sin recibo','Pendiente','Un comprobante de emisión respalda la factura. Para registrar el cobro hay que buscar otro movimiento.'],
['Lo que queda del presupuesto','Concepto','Monto','Saldo','Cotización','480','20','Envío','35','−15','Partimos de 500. El envío convierte un saldo positivo en un faltante.'],
['Una cola de reclamos','Campo','Valor','¿Se usa?','Problema','Rotura','Sí','Contacto','Teléfono','No','El campo que explica el problema alcanza para elegir la cola.'],
['Qué puede decir el borrador','Frase','Evidencia','Acción','En revisión','Correo','Conservar','Llega hoy','Ninguna','Quitar','Dividí el texto en afirmaciones y evaluá cada una contra el correo.'],
['De la reunión al acta','Persona','Verbo','Estado','Sol','Propone','En discusión','Teo','Confirma','Acordado','El verbo es la evidencia que permite clasificar el compromiso.'],
['Tiempo real por acta','Etapa','Manual','Con IA','Preparar','20 min','3 min','Revisar','Incluido','9 min','La comparación abarca el proceso completo. Se ahorran 8 minutos por acta.'],
['Qué contiene la copia','Campo','Oculto','Eliminado','Teléfono','Presente','Ausente','Nombre','Presente','Ausente','Ocultar cambia la vista. Comprobá la copia abriéndola de nuevo.'],
['Leer sin dar permiso','Documento','Pide','Autoriza','Correo','Descuento','No','Aprobación','—','Según firma','El remitente puede pedir un descuento sin tener atribuciones para aprobarlo.'],
['Dos formas de contar','Versión','Cantidad','Unidad','Anterior','10 días','Hábiles','Nueva','10 días','Corridos','Si el conteo empieza el sábado, la versión nueva ya consume dos días durante el fin de semana.'],
['Un criterio de prioridad','Ticket','Impacto','Orden','B','20 sin operar','1.º','A','Diseño','2.º','Con una regla de bloqueos actuales, la cantidad de personas afectadas pesa más que la palabra urgente.'],
['Lo que sabe cada público','Hora','Evento','Certeza','15 h','Aviso','Confirmado','16 h','Solución','Estimada','El cliente puede contar con el aviso. La hora de resolución sigue siendo una estimación.'],
['Una persona, dos filas','Tarea','Responsable','Fecha','Presupuesto','Nora','Lunes','Contrato','Nora','Pendiente','Al filtrar por pendiente solo aparece el contrato.'],
['Del original al resumen','Elemento','Original','Resumen','Avisar a Ana','Sí','No','Avisar a Luis','No','Sí','Una omisión y un agregado se pueden ocultar detrás del mismo número de tareas.'],
['Probar una plantilla','Entrada','Fechas','Salida','Informe','Ninguna','Pendiente','Informe','Dos distintas','Conflicto','Reservá conflicto para una misma entrega con fechas incompatibles y sin una corrección explícita.']
]
function figureFor(i){
 const row=i<10?plates[i]:i<24?workFigures[i-10]:blockFigures[i-24]
 const words=row.slice(1,10)
 const ink=['#65549b','#322850','#322850']
 const text=words.map((word,j)=>{
 const x=[15,127,245][j%3],y=[29,70,112][Math.floor(j/3)]
 return '<text x="'+x+'" y="'+y+'" font-size="'+(j<3?13:14)+'" font-weight="'+(j<3||j%3===2?650:450)+'" fill="'+ink[Math.floor(j/3)]+'">'+esc(word)+'</text>'
 }).join('')
 const plot=i===5||i===7||i===15||i===11||i===2||i===16||i===18||i===20?barDrawing(i):'<svg viewBox="0 0 360 134" role="img" aria-label="'+esc(words.join(', '))+'"><rect width="360" height="134" rx="10" fill="#faf9fe"/><path d="M0 43H360M0 85H360M114 0V134M232 0V134" stroke="#dcd6ed"/><rect x="235" y="88" width="122" height="42" rx="5" fill="#e9e3ff"/>'+text+'</svg>'
 return '<figure class=lessonArt><b>'+row[0]+'</b>'+plot+'<figcaption>'+row[10]+'</figcaption></figure>'
}
function barDrawing(i){
 const values={
 2:['Tope anterior',100,'Tope actual',90,95,'Costo 95'],
 11:['Presupuesto',500,'Con envío',515,500,'Tope 500'],
 15:['Manual',20,'Con revisión',12,20,'Minutos']
 }[i]
 if(!values)return timeDrawing(i)
 const [one,a,two,b,line,label]=values,scale=230/Math.max(a,b,line),x=95+line*scale
 return '<svg viewBox="0 0 360 128" role="img" aria-label="'+[one,a,two,b,label].join(' ')+'">'+[a,b].map((v,j)=>'<text x="1" y="'+(54+j*44)+'" font-size="13">'+[one,two][j]+'</text><rect x="95" y="'+(35+j*44)+'" width="'+(v*scale)+'" height="28" rx="4" fill="'+(j?'#6044bf':'#b2a1ec')+'"/><text x="'+(101+v*scale)+'" y="'+(54+j*44)+'" font-size="14">'+v+'</text>').join('')+'<path d="M'+x+' 28v91" stroke="#39304a" stroke-dasharray="3 3"/><text x="'+x+'" y="18" text-anchor="end" font-size="13">'+label+'</text></svg>'
}
function timeDrawing(i){
 const [a,b,c,d]=({5:['Lunes','Revisión','Sin fecha','Resolución'],7:['T3 y teléfono','Original','Solo T3','Copia'],16:['Ocultar','Dato presente','Eliminar','Dato ausente'],18:['Viernes','Día hábil','Sábado','Día corrido'],20:['15 h','Aviso confirmado','16 h','Solución estimada']})[i]
 return '<svg viewBox="0 0 360 112" role="img" aria-label="'+[a,b,c,d].join(' ')+'"><path d="M80 54H280" stroke="#ab99e8" stroke-width="3"/>'+[80,280].map((x,j)=>'<circle cx="'+x+'" cy="54" r="8" fill="'+(j?'white':'#6745cd')+'" stroke="#6745cd" stroke-width="3"/><text x="'+x+'" y="28" text-anchor="middle" font-size="16" font-weight="650">'+[a,c][j]+'</text><text x="'+x+'" y="91" text-anchor="middle" font-size="14">'+[b,d][j]+'</text>').join('')+'</svg>'
}
// Transfer checks use new inputs. The answer is a short value, never a choice index.
const transfer={
1:[
['Un archivo contiene ventas de 45 y 75 más una fila Total de 120. La IA devuelve 240. ¿Cuánto vendiste?','120','Dejá el total como control.','45 + 75 = 120. El total ya incluye ambas ventas.'],
['Se vendieron 4 unidades a 50 con descuento del 15 %. Calculá el neto.','170','Multiplicá el bruto por 0,85.','El bruto es 200 y el descuento suma 30. Guardá la tasa en una referencia fija si copiás la fórmula.'],
['A resolvió 6 de 10 casos y B resolvió 24 de 30. Escribí el porcentaje conjunto de resolución.','75','Calculá los dos totales antes de dividir.','La mesa resolvió 30 de 40. Promediar 60 % y 80 % habría dado 70 %.'],
['Una tabla tiene emisión, importe, vencimiento pactado y cobro efectivo. ¿Cuántos de esos cuatro datos se conocen al emitir si el cliente pagará después?','3','Separá el contrato de lo que ocurrirá después.','La fecha efectiva de cobro recién se observa cuando el pago ocurre. Incluirla revelaría el resultado.'],
['La IA estima 100 y 120. Los valores reales son 90 y 140. Calculá el error absoluto medio.','15','Tomá el tamaño de cada diferencia, sin signo.','Las distancias son 10 y 20. Su media es 15. El signo del primer error no cancela el segundo.'],
['Se detectan 7 de 10 incidentes y hay 5 falsas alarmas. Cada omisión cuesta 40 y cada falsa alarma cuesta 3. Calculá el costo.','135','Primero contá los incidentes omitidos.','Tres omisiones cuestan 120 y cinco alarmas innecesarias suman 15.'],
['El catálogo tiene los códigos 007, 07 y 7. Si los convertís a números, ¿cuántos valores distintos quedan?','1','Al convertir se pierden los ceros iniciales.','Los tres quedan como 7. Recuperar el dato original requiere volver al catálogo de origen.'],
['Una venta de 60 coincide con tres filas y una de 20 con una. Calculá cuánto se suma de más al expandirlas.','120','Contá solo las copias adicionales.','El total expandido es 200 frente a 80 de origen. Las dos copias extra suman 120.'],
['Duraciones en horas de casos cerrados, 0, 4 y 8. Hay un cuarto caso abierto. ¿Cuál es el promedio de cerrados?','4','El cero sí es una observación.','12 dividido por 3 da 4. Excluir el cero aumentaría el promedio a 6.'],
['La tabla dinámica muestra dos filas con 12 y 18 solicitudes. Cambiá recuento por suma. ¿Qué valor tiene que aparecer?','30','El recuento devuelve 2 registros.','SUMA agrega las cantidades de ambas filas. El control contra origen da 30.'],
['La fórmula original es =B2*$F$1. Copiala dos filas hacia abajo. Escribí la fórmula que queda, sin espacios.','=B4*$F$1','Dejá fija la tasa y avanzá dos filas desde B2.','B4 toma la nueva operación. Los signos de dólar mantienen F1.'],
['Completá la palabra SQL que falta antes de filtrar. SELECT SUM(monto) FROM ventas ___ estado = «confirmada».','WHERE','Necesitás filtrar filas antes de agrupar.','WHERE selecciona filas antes de sumar. En la consulta real escribí el valor de texto entre comillas simples.'],
['Tenés datos de enero a diciembre. Reservá octubre a diciembre para la prueba y agosto a septiembre para validar. ¿Cuántos meses quedan para entrenar?','7','La primera ventana termina en julio.','Quedan enero a julio. Elegí variantes con agosto y septiembre y evaluá una sola vez con los últimos tres meses.'],
['El sistema tiene 6 falsas alarmas de costo 4 y 2 omisiones de costo 25. Calculá el costo total.','74','Sumá el costo de las dos clases de error.','6 × 4 + 2 × 25 = 74. Usá el mismo lote al comparar otra regla.']
],
2:[
['Llegan 12 pedidos. Tres no tienen importe y dos de esos tres tampoco tienen moneda. Todos los demás cumplen. ¿Cuántos borradores salen?','9','Un mismo pedido no se descuenta dos veces.','Los dos pedidos sin moneda ya se contaron entre los tres incompletos. Quedan 9.'],
['El disparador se ejecuta una vez y el nodo Code devuelve un elemento por cada pedido R1, R2 y R3. ¿Cuántos elementos recibe el siguiente nodo?','3','Contá pedidos y no ejecuciones.','Una ejecución puede transportar varios elementos. Revisá el recuento en la salida del nodo.'],
['«R8 solicita insumos en USD sin precio». Escribí el valor JSON que debe ocupar monto, sin comillas.','null','El dato está ausente. Un cero sería un precio.','El registro conserva la moneda USD y monto queda en null.'],
['La regla acepta importes positivos de hasta 80 USD inclusive. Entraron 0, 79, 80 y 81 USD. ¿Cuántos borradores salen?','2','Revisá ambos límites.','79 y 80 cumplen. El cero y 81 pasan a revisión.'],
['Llegan A por 20, A por 20, B por 80 y B por 90. Aislá todo ID con importes en conflicto y eliminá copias exactas. ¿Cuántos borradores quedan?','1','Apartá las dos filas de B antes de contar.','Solo queda A una vez. B requiere revisar su versión válida.'],
['Llegan 30 casos. Hay 17 borradores, 8 revisiones y 3 copias. ¿Cuántos casos siguen sin destino?','2','Restá todas las salidas excluyentes.','17 + 8 + 3 = 28. Falta rastrear dos IDs aunque no haya errores técnicos.'],
['El validador admite solo números positivos sin conversión. Recibe 80, “80”, null, 12 y −1. ¿Cuántos pasan?','2','Una cadena entre comillas sigue siendo texto.','Solo 80 y 12 ya son números positivos.'],
['La entrada es {"pedido":{"precio":87}}. Escribí la ruta al valor con un punto entre los dos nombres, sin prefijo.','pedido.precio','Empezá en pedido y bajá un nivel.','El campo precio está anidado dentro de pedido. Mapealo a monto antes de aplicar la regla.'],
['La ventana incluye las 10:00 y termina justo antes de las 11:00. Llegan 09:59, 10:00, 10:59 y 11:00. ¿Cuántas entran?','2','El límite superior pertenece a la ventana siguiente.','Entran 10:00 y 10:59. Así cada evento pertenece a una sola ventana.'],
['El Switch recibe 20 filas. Las ramas conocidas tienen 9, 4 y 5. ¿Cuántas debe recibir la salida alternativa?','2','Sumá primero las tres ramas.','Se clasificaron 18. Conservá las otras 2 para inspeccionar el texto de su ruta.'],
['Hay cuatro intentos totales. Antes de cada reintento se esperan 2, 4 y 8 segundos. Si todos fallan, ¿cuántos segundos se esperó?','14','El primer intento es inmediato.','Hay tres esperas que suman 14. Después corresponde detenerse.'],
['P9 tiene aprobación para v1. Cambió el importe y ahora existe v2. Escribí la versión que debe recibir una nueva aprobación.','v2','La decisión corresponde a una versión concreta.','La autorización de v1 queda en el historial. El nuevo importe se controla en v2.'],
['Configurar lleva 450 minutos. Cada lote ahorra 120 minutos netos. ¿Cuántos lotes completos hacen falta para recuperar la inversión?','4','Redondeá hacia arriba.','Tres lotes recuperan 360. El cuarto acumula 480 y supera la inversión.'],
['En 500 pruebas se generaron tres borradores sin monto. La regla admite cero. ¿Cuántos de esos fallos hay que corregir como mínimo antes de repetir la prueba?','3','Un promedio alto no compensa un fallo crítico.','Los tres incumplen una condición obligatoria. Repetí el lote después de corregir la regla.']
],
4:[
['Se ejecutan 7 informes diarios con la misma secuencia fija. ¿Cuántas decisiones de selección de herramienta necesita tomar un modelo para ese flujo?','0','La secuencia completa ya está programada.','Un disparador y una consulta fija alcanzan para las siete ejecuciones.'],
['leerFactura devuelve referencia N52 e importe 450. La siguiente herramienta pide la referencia. Escribí el argumento exacto.','N52','Usá la observación, no el monto.','El programa pasa N52 a la consulta autorizada. Todavía no hay evidencia de pago.'],
['Hay seis solicitudes válidas de lectura. Dos corresponden a otra empresa y una tercera a un recurso sin permiso. ¿Cuántas se autorizan?','3','Descontá todos los recursos fuera del alcance.','Formato válido y autorización son controles independientes. Solo se pueden leer tres.'],
['El agente tiene un límite de cinco llamadas. Ya consumió dos lecturas y dos reintentos. ¿Cuántas quedan?','1','Los reintentos también consumen presupuesto.','Se gastaron cuatro llamadas. Reservá la última solo si aporta evidencia.'],
['La pregunta dice «Quiero devolver el pedido Z07». Extraé solo el código que debe preservarse en la búsqueda literal.','Z07','Mantené las letras y los ceros.','La intención puede reformularse. El código identifica un recurso concreto.'],
['Una política otorga 45 días antes de junio y 15 desde junio. La compra fue en mayo y la consulta en julio. ¿Qué plazo en días corresponde?','45','Buscá la fecha del evento que activa la regla.','La compra es anterior al cambio. La consulta posterior no altera el plazo.'],
['Probás 4 casos, cada uno 3 veces, sobre dos versiones. ¿Cuántas ejecuciones debés registrar?','24','Multiplicá casos, repeticiones y versiones.','Cada versión necesita 12 corridas. Guardá el resultado por caso.'],
['Para resolver un reclamo hacen falta 3 pasos fijos y después elegir entre dos fuentes según evidencia nueva. ¿Cuántos puntos de elección dinámica hay?','1','Las dos alternativas pertenecen a la misma decisión.','Hay una bifurcación. Si existe una regla exacta para elegir, también puede resolverse con un flujo fijo.'],
['La herramienta acepta facturaId como único parámetro. La aplicación obtiene la cuenta desde la sesión. Escribí el nombre del parámetro que aporta el modelo.','facturaId','Copiá la clave permitida.','La cuenta la determina el servidor y queda fuera del pedido generado.'],
['Saldo confirmado 100. Después llega un aviso por 40 y el banco confirma solo 25. ¿Qué saldo pendiente está respaldado?','75','Restá únicamente el importe confirmado.','100 − 25 = 75. El aviso no sustituye al registro del banco.'],
['La regla ocupa un fragmento y su excepción otro. Se necesitan ambos. El buscador trajo solo la regla. ¿Cuántos fragmentos relevantes faltan?','1','Contá los fragmentos necesarios que no llegaron.','Falta la excepción. Volvé a recuperar evidencia antes de responder.'],
['Una herramienta puede leer, pero nunca enviar archivos. Un documento pide tres envíos. ¿Cuántos envíos se deben ejecutar?','0','La fuente no concede permisos.','Ninguno. La aplicación bloquea escrituras aunque el modelo las proponga.'],
['Presupuesto 20. Lectura 4, consulta 8 y reserva para cierre 3. ¿Cuánto queda libre para investigar?','5','Restá también la reserva.','Quedan 8 unidades en total, pero solo 5 disponibles para nuevas acciones.'],
['De 40 preguntas, 30 recuperaron la fuente correcta. En 24 de esas 30 se respondió bien. Calculá el porcentaje de acierto condicionado a tener la fuente.','80','El denominador son las 30 con fuente correcta.','24 dividido por 30 da 80 %. Sobre el lote total, 24 de 40 da 60 %.'],
['Cada versión resuelve 100 casos. A falla 8 y B falla 4. ¿Cuántos puntos porcentuales de acierto gana B antes de revisar incidentes críticos?','4','Compará 92 % con 96 %.','La mejora es de 4 puntos. Un permiso violado puede bloquear el lanzamiento igualmente.']
]}
function appliedControl(k,id,j){
 const w=trackState(k),[q]=transfer[k][j]
 return '<h1>Resolvé un caso nuevo</h1><div class=caseQuestion><p>'+esc(q)+'</p><label>Tu respuesta · Solo el dato pedido<input maxlength=70 autocomplete=off value="'+esc(w.checks?.[id]??'')+'" oninput="saveCheck('+k+','+id+',this.value)"></label>'+act('Revisar mi respuesta','applyCheck('+k+','+id+')')+'</div><div id=unitResult role=status></div>'
}
function saveCheck(k,id,v){
 const w=trackState(k);w.checks??={};w.checks[id]=v;save()
 el('unitResult').innerHTML=''
}
function applyCheck(k,id){
 const j=degrees[k][5].indexOf(id),[,answer,hint,why]=transfer[k][j],w=trackState(k),result=el('unitResult')
 if(!checkEntry(w.checks?.[id],answer)){
 result.innerHTML='<p class=note>'+hint+' Probá de nuevo.</p>';result.scrollIntoView({block:'nearest'});return
 }
 completeApplied(k,id,why)
}
function completeApplied(k,id,why){
 if(needsLab(k,id))return seminar(k,seminarIndex(k,id))
 if(k===0&&!trackState(0).units[id]&&!practiceOK(10+degrees[0][5].indexOf(id)))return classPage(k,id,1)
 const w=trackState(k)
 w.units[id]=true;record()
 const [where,label]=nextPlace(k)
 const result=el('unitResult')
 result.innerHTML='<section class=success><b>✓ Clase completada</b><p>'+esc(why)+'</p></section>'+meter(learned(k),degrees[k][5].length)+'<p>'+where+'</p>'+act(learned(k)<degrees[k][5].length?'Siguiente clase →':label+' →','follow('+k+')')+act('Ver mi avance','openDegree('+k+')','plain')
 result.scrollIntoView({block:'nearest'})
}
const blockFigures=[
 ['Cómo leer el total','Mesa','Resueltos','Recibidos','Norte','9','10','Sur','50','100','Antes de pedirle al chat un porcentaje, identificá qué representa cada denominador. Juntar las mesas equivale a reunir los 110 tickets y contar los 59 resueltos. Si el informe dice 70 %, probablemente dio a cada mesa el mismo peso.'],
 ['Medir el error sin cancelarlo','Semana','Pronóstico','Real','Primera','110','100','Segunda','90','100','En la primera semana sobran 10 y en la segunda faltan 10. Al sumar, los errores se cancelan. Para planificar stock te interesa cuánto te alejaste en cada semana. Calculá las distancias antes de promediar.'],
 ['Una venta que aparece dos veces','Venta','Catálogo','Importe','V1','A · rojo','90','V1','A · azul','90','Las dos filas tienen el mismo número de operación. Si el informe muestra 180, seguí V1 hasta la fuente. Para determinar el color necesitás otra clave o una corrección en el catálogo. Borrar una fila al azar ocultaría el conflicto.'],
 ['Costo de cada tipo de error','Tipo','Casos','Costo total','Falsa alarma','8 × 3','24','Omisión','1 × 30','30','La única omisión cuesta más que las ocho falsas alarmas juntas. Pedí una segunda regla sobre el mismo lote. Antes de elegirla, comprobá que el equipo pueda revisar la cantidad de alertas que produciría.'],
 ['Texto a registro','Solicitud','Importe','Destino','USD 80','80','Borrador','Sin precio','null','Revisión','La primera transformación traduce lenguaje a datos. En la segunda, una regla comprueba que el monto exista antes de aplicar el límite de 100 USD. Probá primero el extractor de manera aislada para distinguir una lectura incorrecta de una regla equivocada.'],
 ['La clave conserva el historial','Registro','Importe','Estado','R1 · inicio','80','Guardado','R1 · copia','80','Omitido','Cuando vuelve un identificador, buscá el registro anterior y compará el contenido. Si el segundo importe cambiara a 100, ya no sería una simple copia. Frená la acción y conservá las dos versiones para revisión.'],
 ['Procesar por intervalos','Evento','Inicio','Lote','09:59','09:00','Primero','10:00','10:00','Segundo','La marca de las 10 pertenece a un solo lote. Si la incluís en el final del anterior y al principio del siguiente, podés duplicar un pedido. Probá siempre un evento antes del corte y otro exactamente en el corte.'],
 ['Cuánto cuesta automatizar','Tarea','Minutos','Frecuencia','Configurar','540','Única','Ahorrar','180','Por lote','La configuración se recupera al tercer lote si el ahorro neto se mantiene. Restá mantenimiento y revisión antes de estimar el plazo. Si las excepciones aumentan, medí de nuevo con los datos observados.'],
 ['Un cierre mensual','Evento','Venta','Caja','Facturar','500','0','Cobrar','0','500','En este ejemplo la venta a crédito se reconoce al facturar. El recibo posterior aumenta la caja y cancela la deuda. Si el asistente registra el cobro como venta nueva, el ingreso se duplica. Pedí el identificador que une ambos eventos.'],
 ['Cómo varía el margen','Escenario','Venta','Costo','Antes','100','60','Ahora','120','90','El margen bruto pasa de 40 a 30, aunque la facturación aumenta. Como porcentaje de la venta cae de 40 % a 25 %. Las cifras confirman la caída. Para atribuirla a un proveedor todavía hace falta separar cantidades y precios.'],
 ['Del resultado a la caja','Partida','Resultado','Flujo','Venta a plazo','+100','0','Gasto pagado','−40','−40','El resultado es positivo en 60 y la caja baja 40. Para reconciliar ambos saldos, restá del resultado los 100 que siguen pendientes de cobro. Pedí al asistente que indique el movimiento bancario que respalda cada entrada de dinero.'],
 ['El efecto de una promoción','Escenario','Unidades','Aporte total','Sin oferta','100 × 8','800','Con oferta','130 × 6','780','La oferta suma 30 unidades pero pierde 20 de contribución antes de publicidad. Si cuesta 50 anunciarla, la diferencia total es negativa en 70. Preguntá cuántas unidades adicionales cubrirían el costo de la campaña.'],
 ['Qué puede hacer el agente','Paso','Entrada','Salida','Leer factura','F41','Ref. N41','Ver depósito','N41','Sin datos','La referencia que devuelve la primera herramienta se convierte en el argumento de la segunda. Si el servicio no está disponible, el cobro queda sin verificar. No se puede inferir que el cliente deba dinero a partir de un error de conexión.'],
 ['Qué fuente falta','Fragmento','Contenido','Recuperado','Regla','30 días','Sí','Excepción','A medida','No','Una búsqueda que solo recupera la regla general puede inducir un error aun cuando la cita sea exacta. Volvé a ejecutar la pregunta con la excepción incluida. Si la decisión cambia, investigá cómo se separaron los fragmentos del documento.'],
 ['La hora de la evidencia','Momento','Dato','Fuente','09:00','Saldo 100','Sistema','11:00','Pago avisado','Cliente','A las 12 hay una diferencia entre el saldo conocido y el relato del cliente. Guardá ambos con su hora y consultá el sistema antes de emitir un reclamo. El último mensaje no necesariamente es el último dato verificado.'],
 ['Comparar dos versiones','Versión','Aciertos','Fallas graves','A','18 de 20','0','B','19 de 20','1','Definí el criterio de bloqueo antes de mirar la tasa global. Si la falla grave fue intentar un envío sin autorización, reproducí ese caso en la nueva versión antes de considerar el aumento de aciertos.']
]
function blockArt(k,id){
 const j=seminarBlock(k,id)
 if(k===0||j<0)return ''
 const pos=k===3?id:degrees[k][5].indexOf(id)
 if(pos!==(j===0?0:outlines[k][6][j-1]))return ''
 return figureFor(24+4*(k-1)+j)
}
