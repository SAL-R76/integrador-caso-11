# Misión 5. Selección de herramientas

## BlueDawg - Caso 11: Veterinaria

## 1. Alternativas consideradas

A. Google Apps Script con Google Sheets y Google Forms.

B. Make.

C. Python con GitHub Actions.

Las tres alternativas permiten desarrollar automatizaciones
en la nube sin depender de una computadora local.

## 2. Matriz de decisión

Escala de evaluación: 1 a 5.
Total ponderado: suma de cada calificación multiplicada
por el peso de su criterio.

| Criterio | Peso | Apps Script | Make | Python + GitHub Actions |
|---|---:|---:|---:|---:|
| Cumple la restricción del caso | 3 | 5 | 5 | 5 |
| Corre en la nube | 3 | 5 | 5 | 5 |
| Disparadores automáticos | 3 | 5 | 5 | 5 |
| Facilidad de aprendizaje | 2 | 4 | 4 | 4 |
| Costo y plan gratuito | 1 | 5 | 3 | 5 |
| Exportación a GitHub | 1 | 4 | 4 | 5 |
| Integración de registros, citas y avisos | 3 | 5 | 4 | 3 |
| Total ponderado | | 77 | 72 | 72 |

## 3. Herramienta seleccionada

Google Apps Script obtiene 77 de 80 puntos.

Se selecciona por su integración con Google Sheets,
Google Forms y los servicios de correo electrónico.

Permite desarrollar la lógica mediante JavaScript,
configurar disparadores automáticos y ejecutar el
proceso en los servidores de Google.

Make se descarta principalmente por las restricciones
de créditos de su plan gratuito.

Python con GitHub Actions se descarta por la necesidad
de configurar integraciones y autenticaciones externas
para los servicios que requiere nuestro caso.

## 4. Ficha del stack tecnológico propuesto

| Pieza | Tipo | Versión | Función | Alternativa descartada |
|---|---|---|---|---|
| JavaScript | Lenguaje de programación | ECMAScript compatible con V8 | Validaciones, cálculos y decisiones | Python: requiere integraciones adicionales |
| Google Apps Script | Servicio o API | Runtime V8, por verificar | Ejecutar la automatización en la nube | Make: consumo de créditos |
| Google Sheets | Servicio o API | Servicio administrado | Almacenar registros y calendarios | SQLite: requiere persistencia adicional |
| Google Forms | Servicio o API | Servicio administrado | Recibir solicitudes de citas | Interfaz propia: no permitida |
| SpreadsheetApp | Servicio o API | Integrado en Apps Script | Leer y actualizar hojas de cálculo | API externa de Sheets: innecesaria |
| ScriptApp | Servicio o API | Integrado en Apps Script | Gestionar disparadores | Cron externo: configuración adicional |
| MailApp | Servicio o API | Integrado en Apps Script | Enviar recordatorios y reportes | SMTP externo: requiere configuración |
| LockService | Servicio o API | Integrado en Apps Script | Evitar ejecuciones simultáneas conflictivas | Bloqueos externos: innecesarios |
| PropertiesService | Servicio o API | Integrado en Apps Script | Almacenar configuraciones del sistema | Configuración fija en el código |
| Pieza | tipo | version | funcion
| Editor de Google Apps Script| Servicio o API| Servicio administrado| Desarrollo y exportacion manual del codigo fuente del manifesto
| JSON | Formato de datos | RFC 8259 | Configurar el manifiesto del proyecto | YAML: no corresponde al manifiesto requerido | Pieza|Tipo	|Versión	|Función	|Alternativa descartada
FormApp	|Servicio o API	|Integrado en Apps Script	|Crear formularios y recuperar respuestas.	|API externa de Google Forms: configuración innecesaria.

Los servicios administrados de Google no cuentan con
una versión local independiente que pueda fijarse.

El entorno de ejecución se especificará en el archivo
appsscript.json mediante runtimeVersion: V8.

La versión exacta de clasp se registrará después de
consultarla en la terminal. Se documentarán únicamente
las piezas utilizadas en la implementación definitiva.

## 5. Decisiones de diseño

| Decisión | Opciones | Elección | Consecuencia |
|---|---|---|---|
| Almacenamiento | Google Sheets, CSV, SQLite | Google Sheets | Facilita la administración de registros sin servidor propio, aunque tiene limitaciones de escala. |
| Motor de automatización | Apps Script, Make, Python con GitHub Actions | Apps Script | Integración nativa con servicios de Google y dependencia de sus cuotas. |
| Registro de citas | Correo electrónico, Google Forms, captura manual | Google Forms | Permite recibir datos estructurados y procesarlos automáticamente, sin desarrollar una interfaz propia. |

## 6. Restricciones técnicas

- Ejecución automática en la nube.
- No desarrollar páginas web ni interfaces propias.
- No almacenar credenciales en el repositorio.
- Utilizar únicamente datos ficticios en las pruebas.
- Evitar lógica duplicada.
- Mantener actualizado el código exportado en GitHub.
- Controlar las cuotas de ejecución y envío de correos.
- Verificar las versiones reales antes de cerrar la misión.

## 7. Documentación consultada

- https://developers.google.com/apps-script/guides/services/quotas
- https://developers.google.com/apps-script/guides/triggers/installable
- https://developers.google.com/apps-script/guides/clasp
- https://developers.google.com/apps-script/reference/mail/mail-app
- https://www.make.com/pricing
- https://docs.github.com/en/actions/concepts/billing-and-usage


  
## 8. Evaluación de seguridad de las herramientas de desarrollo

Durante la configuración de clasp 3.4.1 se realizó una auditoría de seguridad mediante npm audit.

Después de aplicar las actualizaciones compatibles, se detectaron siete vulnerabilidades: cinco moderadas y dos altas, asociadas principalmente a las dependencias glob, minimatch y zod.

Se evaluó la actualización de dichas dependencias, pero se determinó que sustituirlas por versiones mayores podría generar incompatibilidades.

Por esta razón, se decidió utilizar temporalmente la exportación manual del código fuente y del manifiesto de Google Apps Script hacia GitHub.

Esta decisión no modifica la arquitectura ni la ejecución automática de BlueDawg en la nube. Su principal desventaja es la necesidad de sincronizar manualmente los cambios del código fuente.

Referencia: https://developers.google.com/apps-script/guides/projects
