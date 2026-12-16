# Aplica Academy
Proyecto independiente. No modifica el buscador. Node 24, sin dependencias para el servidor. Desde academy, ejecutar node --test test.mjs y node server.mjs. Navegar a http://localhost:3000. Para probar el recorrido sin integraciones, abrir la copia Aplica_v4.html como archivo local. No distribuir esa copia como curso de producción.

Configuración mediante variables del entorno de ejecución, nunca en el repo.
- ORIGIN debe coincidir con el origen sin barra final, HTTPS en producción. PORT por defecto 3000. DB_PATH apunta a SQLite en un volumen persistente con copia de seguridad. Ejecutar una sola instancia.
- RESEND_KEY y FROM con remitente verificado para códigos de acceso.
- STRIPE_SECRET y STRIPE_PRODUCT para Checkout y portal de cliente con cancelación habilitada. Probar en sandbox primero. El servidor consulta el estado activo de Stripe al acceder, en lugar de confiar en el retorno del navegador.
- El lector PDF usa PDF.js desde jsDelivr y procesa hasta 8 páginas en el navegador. TXT o carrera manual sin dependencias. Solo se guarda la selección de ruta, nombre, email, referente, progreso, certificado e identificador de cliente. Los enlaces de verificación exponen nombre, fecha e identificador.

Alcance piloto. Recomendación por reglas y palabras clave. Sin conexión a vacantes, sin predicciones salariales. Un curso introductorio con cuatro preguntas finales. Antes de abrir ventas validar el contenido, cuotas y política de reintentos, evitar alias de correo y altas automatizadas, controlar pagos duplicados, probar facturación y cancelación, revisar privacidad y términos. La verificación de correo no comprueba identidad personal. No hay SSO ni sincronización con el proyecto original.

Versión 4. Ocho pasos, cuatro certificaciones introductorias con prácticas comunes y una pregunta específica por área. La tabla preferences guarda objetivo intermedio, perfil y autoevaluación. Las métricas de habilidades son autodeclaradas. La tabla route mantiene la columna answer por compatibilidad. La tabla funnel solo guarda contadores diarios por evento, una vez por carga de página. Para ver el recorrido, ejecutar SELECT day,event,n FROM funnel ORDER BY day DESC,event; Los eventos month y year indican intención de pago. No son ventas. Hay que validar las compras con Stripe. Es posible que un visitante vuelva a contarse al actualizar la web.
