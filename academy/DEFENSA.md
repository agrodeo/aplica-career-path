# Aplica · Protocolo de evaluación de Finanzas con IA

## Alcance
Es una evaluación privada de análisis financiero gerencial. No acredita habilitación profesional. Ocho casos independientes con información sintética, 25 controles numéricos y una defensa sin asistencia de IA durante la explicación. El estudiante usa su propio asistente y su planilla durante los laboratorios. Las fórmulas y las salidas textuales no prueban por sí solas autoría. No emitir por completar campos.

## Antes de evaluar
1. Pedir el archivo de cálculo con fórmulas y el historial original de los intercambios. Revisarlos en pantalla, sin conservar contraseñas ni datos de terceros. No admitir datos reales de clientes. El alumno decide qué pantalla compartir.
2. Comparar la primera respuesta con la segunda. Debe identificarse al menos un error, límite o supuesto puesto a prueba y una modificación verificable. Si la respuesta inicial era correcta, aceptar una prueba de sensibilidad bien ejecutada.
3. Elegir al azar dos casos además del final. Pedir que reproduzca un resultado desde la fuente y explique una limitación. No aceptar una captura de pantalla como sustituto del cálculo.
4. Con el caso final abierto, cambiar una variable en vivo. El alumno primero predice la dirección del cambio, después recalcula y explica si su decisión se mantiene. Documentar la prueba y el resultado en la devolución.

## Rúbrica
Cada criterio se califica entre 0 y 25. Usar 0 ante evidencia ausente, 10 ante ejecución mecánica con errores sustantivos, 15 ante una solución correcta pero incompleta, 20 ante solución independiente y reproducible, 25 si resiste una variación inesperada. Requerir 80/100, al menos 15 en cada dimensión y evidencia original. Ante plagio, datos inventados o imposibilidad de defender una fórmula, devolver y pedir una nueva entrega.

- **Fuentes y cálculos.** Reconcilia filas y signos. Identifica la interacción precio-volumen, usa el denominador correcto y conserva los períodos de corte.
- **Trabajo con IA.** Delimita datos, pide salidas verificables, contrasta el resultado fuera del modelo y aporta evidencia concreta de la segunda iteración.
- **Decisión.** Distingue resultado, caja y liquidez. Explicita hipótesis, cuantifica el riesgo, propone acción y fija un umbral para revisarla.
- **Defensa.** Explica la hoja sin leer la respuesta del modelo, detecta una anomalía nueva y actualiza la decisión.

## Preguntas y claves de corrección
1. ¿Qué pasa si coinciden emisor y documento pero cambia el monto? Aislar el conflicto, pedir comprobante y documentar la resolución. La suma previa deja de ser definitiva.
2. ¿Por qué no concilia el puente con dos bases viejas? Falta 20 × (−4) = −80. Usar volumen nuevo para precio asigna la interacción al precio.
3. ¿Y si el turno adicional costó 70? El residual pasa de 45+k a k−25, favorable para todas las variantes. No atribuir causalidad sin evidencia.
4. ¿Cuántas unidades mantienen el beneficio anterior? Redondear hacia arriba el volumen original multiplicado por el margen original y dividido por el nuevo margen. Margen cero impide cubrir fijos positivos.
5. ¿Qué cambia si se retrasan 120 de cobros? Operación y caja final bajan 120 manteniendo la misma utilidad. La depreciación no genera un cobro.
6. ¿La mejora equivale a ganar 400 todos los años? No. Es una disminución puntual del saldo, bajo ventas homogéneas y con los demás supuestos fijos.
7. ¿Qué pasa si mayo sube 60? Los errores previos son invariables. El error promedio del ingenuo pasa a 80/3 y el de la media móvil a 25. No generalizar con tres meses.
8. ¿Qué caja queda con 50 % de cobro? Caja base menos 0,10 × facturación de mayo. Faltante = máximo entre 0 y 500 menos esa caja. No confundir ventas con cobros. Si el alumno recomienda aumentar los cobros, exigir plazo, responsable y medida alternativa ante incumplimiento.

## Operación en servidor
Con acceso administrativo al volumen SQLite y la variable DB_PATH correcta, ejecutar node review.mjs list, luego node review.mjs show ID. La salida incluye las claves numéricas para esa variante y las evidencias. No compartirla con otros alumnos. Los comandos administrativos presuponen un evaluador autorizado. No hay agenda ni videollamada integrada.

Para devolver, usar node review.mjs return ID "Devolución específica con al menos treinta caracteres". Explicar el hallazgo, indicar dónde aparece y proponer un nuevo control. El alumno puede corregir y solicitar otra revisión. Para aprobar tras la defensa, usar node review.mjs approve ID "Acta de la defensa, cambio evaluado y justificación" P1 P2 P3 P4 con cuatro enteros. El servidor comprueba umbrales y el registro se consulta al volver al aula. El revisor debe registrar su identidad en el acta. Para lanzar comercialmente hacen falta docentes, canal de contacto, plazos, política de apelación y validación piloto con alumnos.
