# Aplica Academy · registro y referidos

Aplicación Node 24 sin paquetes externos. Desde academy ejecutar node --test test.mjs.
El HTML Aplica_v9.html abierto como archivo simula registro y compras. Para probar cuentas, enlaces y base persistente, usar el servidor.

## Desarrollo local
    LOCAL_MAIL=1 ORIGIN=http://127.0.0.1:3000 node server.mjs

Abrir http://127.0.0.1:3000 y completar el diagnóstico. En este modo exclusivamente local los códigos aparecen en la terminal. Usar cuentas ficticias. Crear una cuenta, copiar el enlace y abrirlo en perfiles de navegador independientes. Repetir con cinco direcciones distintas. En Windows se puede definir LOCAL_MAIL y ORIGIN mediante las variables de entorno de la sesión. La base predeterminada queda en academy.sqlite.

## Producción
Ejecutar una única instancia con disco persistente en Node 24 o construir la imagen con docker build -t aplica-academy . desde esta carpeta. Montar un volumen privado y escribible en /data. Usar HTTPS con proxy al puerto 3000. Configurar en el gestor de secretos del hosting, nunca en el repo:

- NODE_ENV=production, ORIGIN con origen HTTPS sin barra final y PORT según hosting. No activar LOCAL_MAIL.
- DB_PATH en volumen persistente (en Docker /data/academy.sqlite). Respaldar SQLite incluyendo su estado WAL con herramientas de copia consistentes.
- RESEND_KEY y FROM con dirección verificada. Probar entrega, reenvío y vencimiento antes de abrir inscripciones.
- STRIPE_SECRET y STRIPE_PRODUCT para Checkout recurrente mensual USD 33 o anual USD 249. Habilitar portal de cliente, cancelaciones y validar todo en sandbox. Si faltan las claves, se mantiene la vía de referidos. No se usan webhooks. Se consulta la suscripción al acceder. Un desbloqueo con referidos no cancela automáticamente una suscripción activa.
- Limitar tráfico y automatizaciones en el proxy. Validar privacidad, política de datos, reembolsos y abuso antes de lanzar campañas.

## Cuentas
El código dura 10 minutos y admite cinco intentos. La solicitud se guarda en sessionStorage para sobrevivir a recargas de la pestaña. Las sesiones duran siete días. Se almacena el perfil, correo, nombre, selecciones, progreso, código de certificado e identificador de cliente. PDF.js se carga desde jsDelivr y lee las primeras ocho páginas en el navegador. No se sube el CV. La orientación se basa en reglas y autopercepción.
Las invitaciones /i/<código> guardan el primer enlace válido en una cookie del navegador por siete días. El registro debe hacerse en el mismo navegador. Se admiten enlaces históricos /?ref=ID. No hay crédito por clics, usuarios preexistentes ni repetir el mismo email. Gmail se normaliza para alias con puntos y +. Se verifica control del correo, no identidad de personas distintas. Al llegar a cinco se habilita el curso de la cuenta, sin emitir el certificado hasta aprobar. El contador se actualiza cada diez segundos en la pantalla de invitaciones. El certificado público /?cert=<código> expone nombre, fecha, especialidad e identificador. La tabla funnel agrupa eventos diarios por paso, no ventas confirmadas.

Finanzas v9 reemplaza el examen breve por ocho casos, ejercicios con asistente externo, planilla y defensa. Ver DEFENSA.md. El progreso local depende del almacenamiento del navegador. Los demás cursos mantienen su evaluación anterior. El servidor requiere finance.mjs y review.mjs. La demo directa es Aplica_Finanzas.html. En producción las evidencias textuales quedan en SQLite. Las notas del docente no se envían por correo. No hay modelo conectado ni calificación semántica automática. No usar información sensible. Las versiones antiguas de certificados conservan validez bajo sus condiciones originales.
