# Aplica · Finanzas con IA · Piloto con cuenta

Abrir la raíz de GitHub Pages para activar la integración. El HTML directo funciona como práctica local. El portal laboral sigue accesible con ?empleos=1. Las tres migraciones en supabase/migrations que comienzan por 20261218 ya están aplicadas en el proyecto de Aplica.

## Flujo de evaluación

Cada alumno confirmado puede guardar su progreso y, tras superar los controles, entregar la carpeta y un ZIP privado de hasta 10 MB. Hasta tres cargas en 24 h por alumno. No procesar cobros durante el piloto. Comprobar cinco invitados confirmados antes de conceder el primer examen gratuito. La entrega no equivale a la aprobación. El registro conserva la copia de cada intento, aun cuando haya devolución.

Usar exclusivamente una cuenta administrativa de Supabase autorizada. En el editor SQL listar entregas pendientes con la primera consulta. Para cada ID leer su carpeta y recuperar el ZIP privado indicado en attachment desde Storage → academy-work. No publicar los adjuntos, enlaces de acceso ni calificaciones en el repositorio. Validar el ZIP como contenido no confiable, sin habilitar macros. Revisar el caso, coordinar defensa y registrar el acta. La calificación se efectúa en una transacción mediante la función restringida. Los valores de ejemplo deben sustituirse por la evaluación efectiva.

```sql
select a.id, a.submitted_at, a.holder, a.attachment,
 (select count(*) from public.academy_progress p join auth.users u on u.id=p.student
 where p.referred_by=a.student and u.email_confirmed_at is not null and not u.is_anonymous) as confirmados
from public.academy_attempts a where status='pending' order by submitted_at;
select work from public.academy_attempts where id = '<id>'::uuid;
select public.academy_review('<id>'::uuid,'<evaluador>','<devolución de 40 caracteres o más>',array[0,0,0,0],false);
```

Usar false si corresponde devolver para corrección. Usar true solo tras aprobar la defensa oral. La función exige 80 puntos y al menos 15 por eje para generar una credencial verificable. Conservar una justificación privada para cualquier revocación. La URL compartible muestra nombre y fecha, nunca el expediente.

## Examen profesional individual

Recibir por un canal privado acordado el JSON, el libro editable, las consultas, los resultados en Python y el informe. Verificar identidad y obtener permiso para incluir el nombre en el enlace compartible. Abrir archivos como datos, sin ejecutar macros ni código de terceros. Revisar el historial de trabajo y recalcular de forma independiente. No confiar en el campo pass. Conservar el acta y los datos personales fuera de GitHub.

Puntuar de 0 a 25 cada eje. 0–14 si no puede reproducirlo, 15–19 si necesita ayuda puntual, 20–24 si lo reproduce y explica riesgos, 25 si además aporta una prueba de refutación independiente. Exigir al menos 80 y 15 por eje. Devolver con una nueva variante ante cualquier error crítico de caja, fuente inventada, exposición de datos o fuga temporal.

1. Técnica. Conciliar libro, puente de ingresos, presupuesto, margen, flujo y capital de trabajo. Modificar un saldo y comprobar si la caja responde con el signo correcto.
2. Auditoría. Pedir una transformación reproducible. Introducir una factura duplicada con otro importe. Debe retener el conflicto, no borrar indiscriminadamente.
3. Predicción. Repetir el corte temporal en Python, comparar referencia y árbol, verificar el cálculo de error y signo del sesgo. Cambiar el plazo de cobros y exigir una explicación de qué etiquetas se pueden usar al entrenar.
4. Defensa en vivo. Cambiar el porcentaje cobrado sin avisar. Calcular faltante, umbral de cobro y alternativa. Pedir evidencia de por qué se sostiene o revierte la decisión. Registrar la calificación y quién revisó.

Para verificar una credencial actual utilizar la raíz con ?cert=UUID. El script emitir-finanzas.mjs y el registro JSON anterior se mantienen exclusivamente para compatibilidad con credenciales previas. Toda emisión nueva debe pasar por academy_review.
