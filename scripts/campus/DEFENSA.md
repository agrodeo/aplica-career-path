# Defensa de las cinco rutas

La carpeta exportada por el alumno contiene datos locales modificables. Por sí sola no prueba autoría, identidad ni aprendizaje. El piloto no recibe carpetas automáticamente. El responsable de Aplica debe habilitar un canal privado antes de ofrecer la evaluación.

1. Confirmá la identidad, el nombre a publicar y el consentimiento informado del alumno. El enlace codifica el nombre, el programa y la fecha. Cualquier persona con el enlace podrá leerlos incluso después de revocar la verificación.
2. Revisá la carpeta de versión 2 y el archivo editable en un entorno de prueba. No ejecutes código del alumno en un equipo de producción. Verificá el resultado con las fuentes originales.
3. Pedile que reproduzca una decisión y cambie una variable durante la defensa. En Productividad cambiá quién aprueba. En Datos cambiá el tamaño de un grupo. En Automatización cambiá un importe al límite. En Finanzas diferí otro cobro. En Agentes simulá un error de consulta.
4. Asigná hasta 25 puntos por exactitud, evidencia reproducible, controles y defensa oral, en ese orden. Un criterio con menos de 15 puntos, total inferior a 80, datos inventados, una acción no autorizada o un error crítico impiden emitir.
5. Prepará fuera del repositorio una revisión privada JSON con los campos name, course, scores (cuatro enteros), oral, filesValidated, consent y criticalError. El curso coincide con el campo course de la carpeta. Solo el evaluador completa la revisión.
6. Desde la raíz de una copia confiable y actualizada ejecutá `node scripts/campus/issue-reviewed.mjs /privado/revision.json /privado/carpeta.json`. El comando valida los controles y agrega un identificador y una huella al registro. Guardá privadamente el enlace devuelto. Publicá exclusivamente el cambio de public/registro.json por la rama autorizada. Nunca publiques los JSON privados ni el enlace en los registros del despliegue.
7. Tras el despliegue verificá el enlace y entregalo al alumno por el canal acordado. La página ofrece el acceso para añadir la credencial a LinkedIn. Para revocar, quitá únicamente la entrada de ese ID del registro, publicá y comprobá el enlace anterior.

La prueba local `node scripts/campus/cred-test.cjs` usa un registro temporal. No escribe en el registro público.
