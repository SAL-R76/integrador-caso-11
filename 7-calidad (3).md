# Misión 7. Calidad de software

**BlueDawg — Caso 11: Veterinaria**

## 1. Objetivo y condiciones

Evaluar la exactitud, eficiencia y autonomía del seguimiento de vacunación. Se emplean exclusivamente datos ficticios y el buzón de prueba configurado en Apps Script. Las reglas de vacunación de prueba no constituyen indicaciones médicas.

Las pruebas locales con servicios simulados no sustituyen las pruebas en la nube. Los campos PENDIENTE deben completarse con resultados observados, no con resultados esperados. Las pruebas que cambien historiales se realizan en una copia de prueba configurada con su propio formulario, propiedades y activadores; no se alteran los registros históricos del proyecto original.

## 2. Medición antes y después

Utilizar cinco ciclos de vacunación con el mismo conjunto de datos, fecha de referencia, historial inicial y reglas en ambas modalidades. Preparar una clave de resultados esperados antes de medir. En la modalidad manual: calcular fechas, determinar estados y avisos según citas e historial, redactar/enviar los avisos correspondientes al buzón de prueba y preparar/enviar el reporte mensual si corresponde. En la modalidad automática: ejecutar BlueDawg con las mismas condiciones iniciales y comprobar los mismos resultados. No reutilizar el historial ya procesado para medir el primer envío. Pedir a un compañero de otro equipo que cronometre si se trabaja individualmente. Registrar el tiempo desde el inicio del procesamiento hasta que estén generados los resultados y solicitudes de envío; excluir la preparación de datos en ambas modalidades y registrar por separado cualquier espera de activación o entrega de correo.

Fecha de comunicación de los resultados: 16/12/2026. Fecha efectiva de medición y nombre de quien cronometró: PENDIENTE de confirmar. Muestra: cinco ciclos del escenario de prueba; identificadores previstos V001–V005, pendientes de confirmar contra la copia utilizada. Los resultados de esta sección fueron comunicados por el integrante del proyecto.

| Indicador | Antes (manual) | Después (automático) | Cómo se midió |
|---|---:|---:|---|
| Tiempo promedio por ciclo (s) | 424,00 | 2,866 | Tiempo total cronometrado / 5 |
| Ciclos con errores (de 5) | 1/5 (20 %; reportado, por conciliar) | 0/5 (0 %; reportado) | Comparar fecha, estado y decisión de aviso con la clave esperada; un ciclo cuenta una vez |
| Cumplimiento de avisos (%) | 66,67 % (2/3) | 100 % (3/3) | Avisos correctos efectivamente recibidos / avisos esperados × 100; registrar además avisos indebidos o repetidos |

Tiempo total manual: **2 120 s (35 min 20 s)**.

Tiempo total automático: **14,33 s**.

Reducción del tiempo = (2 120 − 14,33) / 2 120 × 100 = **99,32 %**.

Ahorro total: 2 105,67 s (35 min 5,67 s). Ahorro promedio por ciclo: 421,134 s. Razón entre tiempos: 147,94; el tiempo manual fue aproximadamente 148 veces el automático. La mejora en cumplimiento de recordatorios fue de 33,33 puntos porcentuales.

Cantidad de avisos esperados: 3. Avisos correctos manuales: 2. Avisos correctos automáticos: 3. Avisos indebidos/repetidos y recepción del reporte mensual en esta medición: PENDIENTE de confirmación.

### Interpretación y control de evidencias

La estimación inicial de la Misión 2 fue una reducción del 90 % en tiempo administrativo. El resultado cronometrado del escenario de cinco ciclos es 99,32 %, una diferencia de 9,32 puntos porcentuales. No se considera una estimación del ahorro de toda la clínica, pues se trata de una muestra pequeña y de una ejecución concreta que incluye comunicaciones.

El integrante reportó un ciclo incorrecto en el proceso manual y ninguno en el automático. Sin embargo, las anotaciones manuales preliminares presentan varias diferencias respecto de la clave del escenario original (si los datos se cargaron el mismo día): V002 figura como segundo aviso sin historial previo; V003 figura con 0 días y segundo aviso en vez de −3 días y sin aviso; V004 y V005 tienen fechas o estados diferentes de los esperados. Debe verificarse la fecha de referencia, la base utilizada y la tabla final manual antes de dar por validada la tasa de errores. No se sustituye el conteo comunicado por una inferencia a partir de anotaciones preliminares. Las mediciones de tiempo y cantidades de avisos se conservan según lo reportado.

## 3. Tabla de pruebas de requisitos

| Prueba | Requisito | Datos de entrada | Esperado | Obtenido | Pasa |
|---|---|---|---|---|---|
| P01 | RF01 | Cuatro ciclos nuevos V010–V013 en la copia de calidad: dos válidos y dos inválidos (mascota inexistente y fecha inválida) | Procesar los dos válidos y registrar los dos errores sin interrumpir el procesamiento | V012 rechazado por mascota inexistente; V013 por fecha inválida; V010 y V011 procesados | SÍ (confirmado por el integrante) |
| P02 | RF02 | Dante (V010, perro) y Salem (V011, gato), aplicación 01/12/2026, VACUNA_DEMO, DOSIS_1 | Intervalos de 30 y 21 días, respectivamente | Dante: 30 días; Salem: 21 días | SÍ (confirmado por el integrante) |
| P03 | RF03 | V010 y V011, aplicación 01/12/2026; intervalos de 30 y 21 días | Próximas fechas 31/12/2026 y 22/12/2026; DOSIS_2 en ambos | Ambas fechas y etapas coinciden con la clave del escenario controlado | SÍ (confirmado por el integrante) |
| P04 | RF04 | 3 ciclos a 7 días, sin historial | 3 primeros avisos, registrados y recibidos en buzón de prueba | Medición reportada: 3/3 avisos correctos en escenario mixto (no acredita por sí sola los tres ciclos a exactamente 7 días) | PENDIENTE de prueba específica |
| P05 | RF05 | Solicitud válida mediante Forms; controles con correo incorrecto, ciclo inexistente y solicitud duplicada | 1 cita aceptada y 3 rechazadas; ningún duplicado | PENDIENTE | PENDIENTE |
| P06 | RF06 | V006–V009 a 3 días; historial ficticio de primer aviso anterior; V007 y V009 con cita válida | Exactamente 2 segundos avisos para los ciclos sin cita | Rex (V006) y Nala (V008) recibieron el segundo aviso; Zeus (V007) y Thor (V009) no; ambos envíos registrados y sin duplicados al repetir | SÍ (confirmado por el integrante) |
| P07 | RF07 | 5 ciclos: 2 vencidos y 3 no vencidos; uno de los vencidos con cita válida | Exactamente 2 vencidos, incluida la vacuna con cita | PENDIENTE | PENDIENTE |
| P08 | RF08 | Primer envío del mes en ambiente de prueba con vencimientos conocidos | Un reporte con todos los vencidos válidos, incluso con cita, recibido por el responsable de prueba | PENDIENTE | PENDIENTE |
| P09 | RNF01 | Programar demo con nuevo ciclo a 7 días y cerrar la computadora | Ejecución automática registrada, correo y hoja actualizada sin intervención | PENDIENTE (actividad marcada realizada; adjuntar evidencia) | PENDIENTE |
| P10 | RNF02 | Repetir el proceso con los mismos datos y el mismo día | No se duplican avisos ni reporte mensual | RF06: no se duplicaron los dos segundos avisos; motor: no se duplicaron las incidencias de V012 y V013. Falta consolidar evidencia de primeros avisos y reporte mensual | PARCIAL |
| P11 | RNF03 | Inspección de archivos y del historial Git del repositorio público | Sin credenciales, tokens ni datos personales reales publicados | PENDIENTE | PENDIENTE |

## 4. Pruebas complementarias y evidencias

| Prueba | Resultado esperado | Resultado registrado |
|---|---|---|
| Inicializar sobre hojas existentes | Conserva estructura y registros | Usuario confirmó que las hojas se conservaron |
| Cargar datos ficticios | Inserta los registros en sus tablas | Usuario confirmó escritura correcta |
| Vincular formulario recién creado | Se crea el destino de respuestas sin excepción | Usuario confirmó ejecución correcta tras corregir getDestinationId() |
| probarReglasNotificaciones | 14/14, sin correos | Local: 14/14; Apps Script: PENDIENTE de transcribir |
| probarReglasReportes | 12/12, sin correos | Local: 12/12; Apps Script: PENDIENTE de transcribir |
| Avisos inciertos históricos | El coordinador indica REQUIERE_REVISION sin reenviar automáticamente | Local con servicios simulados: 3/3 escenarios; nube: PENDIENTE |

### 4.1. Prueba de aceptación RF06 — segundo recordatorio

Fecha de referencia del escenario: 16/12/2026. Entorno: copia de calidad. Resultados comunicados por el integrante del proyecto; capturas y fecha/hora efectiva de ejecución pendientes de adjuntar.

Se prepararon cuatro ciclos con tres días restantes y registros históricos ficticios del primer aviso, fechados cuatro días antes. Se registraron citas válidas para Zeus y Thor. Los cuatro primeros avisos son datos de preparación (fixtures), no evidencia de envíos reales.

| Ciclo | Mascota | Cita válida | Segundo aviso esperado | Segundo aviso observado | Resultado |
|---|---|---|---|---|---|
| V006 | Rex | No | Sí | Sí | Correcto |
| V007 | Zeus | Sí | No | No | Correcto |
| V008 | Nala | No | Sí | Sí | Correcto |
| V009 | Thor | Sí | No | No | Correcto |

Comprobaciones confirmadas:

- Rex recibió el segundo recordatorio.
- Zeus no recibió el segundo recordatorio.
- Nala recibió el segundo recordatorio.
- Thor no recibió el segundo recordatorio.
- Los dos envíos aparecen en Notificaciones.
- La segunda ejecución no duplicó los avisos.

Resultado: **6/6 comprobaciones satisfactorias; RF06 aprobado**. Exactitud de decisión: 4/4 (100 %); cumplimiento de segundos avisos esperados: 2/2 (100 %); segundos avisos indebidos: 0; segundos avisos duplicados al repetir: 0. Estos resultados respaldan parcialmente RNF02, sin sustituir la prueba completa de no duplicación de primeros avisos y reportes mensuales.

Evidencias sugeridas: captura de las dos citas AGENDADA; historial de Notificaciones de V006–V009; los dos correos de segundo aviso; registro de la segunda ejecución. Ocultar direcciones personales y enlaces privados. Pendiente adjuntar evidencias; no se afirma que hayan sido inspeccionadas.

Evidencias (captura, fecha o enlace): PENDIENTE. No incluir direcciones personales ni identificadores privados en evidencias públicas.

### 4.2. Prueba de aceptación del motor — RF01, RF02, RF03 y apoyo a RNF02

Entorno: copia de calidad. Fecha de aplicación para los ciclos válidos: 01/12/2026. Resultados comunicados por el integrante; fecha y hora efectivas de ejecución y capturas pendientes de adjuntar.

Se utilizó una variante del escenario inicialmente planteado: se agregaron cuatro ciclos nuevos sin borrar los historiales ni los ciclos anteriores. Los dos ciclos válidos comparten vacuna, etapa y fecha de aplicación, y difieren en especie. Los otros dos tienen datos inválidos deliberadamente. Se ejecutó `procesarVacunaciones` y se repitió el procesamiento para verificar las incidencias.

| Ciclo | Entrada | Resultado esperado | Resultado confirmado |
|---|---|---|---|
| V010 | Dante, M010, PERRO, VACUNA_DEMO, DOSIS_1, 01/12/2026 | 30 días; 31/12/2026; DOSIS_2 | Coincide |
| V011 | Salem, M011, GATO, VACUNA_DEMO, DOSIS_1, 01/12/2026 | 21 días; 22/12/2026; DOSIS_2 | Coincide |
| V012 | M999, mascota inexistente | Rechazo y registro de incidencia | Confirmado |
| V013 | M010, FECHA_INVALIDA | Rechazo y registro de incidencia | Confirmado |

Comprobaciones confirmadas por requisito:

- RF01: rechazo de V012; rechazo de V013; los registros incorrectos no impidieron procesar los válidos (3/3).
- RF02: intervalo canino de 30 días para Dante; intervalo felino de 21 días para Salem (2/2).
- RF03: próxima fecha de Dante 31/12/2026; próxima fecha de Salem 22/12/2026; DOSIS_2 para ambos (3/3).
- RNF02: la segunda ejecución no duplicó los registros de errores (1/1; evidencia parcial del requisito global).

Resultado: **9/9 comprobaciones satisfactorias**. RF01, RF02 y RF03 aprobados en el escenario evaluado. No se suman estos cuatro ciclos al conjunto de cinco ciclos empleado para los indicadores de tiempo, errores y recordatorios. No se afirma que todos los casos posibles de datos inválidos hayan sido probados.

Evidencias sugeridas: captura de Vacunaciones con V010–V013, captura de las incidencias de V012 y V013, registros de ambas ejecuciones. Evidencias y fecha/hora efectivas: PENDIENTE.

## 5. Revisión de código

Revisión preliminar de los archivos entregados; falta verificar la versión definitiva en GitHub y realizar la revisión cruzada exigida por el docente. Revisor de otro equipo: PENDIENTE.

| Revisión | Sí / No | Dónde (archivo y línea o función) | Commit de la corrección |
|---|---|---|---|
| Hay lógica repetida en dos o más lugares | PENDIENTE revisión cruzada | Revisar puntos de entrada y funciones auxiliares | PENDIENTE si aplica |
| Hay archivos o código que no se usan | PENDIENTE | Verificar Code.gs, carpeta flujo y ausencia de dependencias npm innecesarias | PENDIENTE si aplica |
| Las versiones coinciden con la ficha tecnológica | PENDIENTE | appsscript.json y 5-herramientas.md; V8 y servicios administrados | PENDIENTE si aplica |
| Hay páginas web, HTML o archivos de interfaz que el proyecto no pide | PENDIENTE | Revisar árbol completo; Forms es servicio permitido | PENDIENTE si aplica |
| Hay contraseñas o datos fijos escritos dentro del código | PENDIENTE | PropertiesService, archivos e historial; diferenciar constantes de negocio y fixtures ficticios de secretos | PENDIENTE si aplica |

### Incidencias y mejoras

| Hallazgo | Corrección o decisión | Estado / commit |
|---|---|---|
| Dependencias vulnerables de clasp | Retirar clasp y documentar exportación manual provisional | Decisión tomada; aceptación docente y commit: PENDIENTE |
| Formulario sin destino provoca excepción | Manejo específico de la ausencia de destino y vinculación a Sheets en crearFormularioCitas() | Corregido y confirmado por usuario; commit: PENDIENTE |
| Avisos inciertos históricos no se reflejaban en estado general | Code.gs, BlueDawg.ejecutar(): comprobar estados EN_CURSO_PRUEBA e INCIERTA_PRUEBA del historial | Corrección preparada y probada localmente; usuario confirmó que terminó el paso de actualización. Evidencia de ejecución y hash del commit: PENDIENTE |
| Modelo menciona clase Reporte, implementación utiliza objeto literal | Alinear 4-planos.md con GeneradorReportes.construirReporte() | PENDIENTE |

## 6. Limitaciones y conclusiones

- Prototipo académico: correo exclusivo de prueba, calendarios ficticios, sin autenticación del propietario ni gestión de cupos de citas.
- Parte de una aplicación previa y reglas de etapa; no cubre primeras dosis sin historial ni calendarios terminales sin regla posterior.
- Las reservas previas a un envío evitan reintentos ciegos, pero no garantizan entrega exactamente una vez. Un envío incierto requiere revisión.
- Cuotas y horarios de Apps Script condicionan la ejecución; el reporte se limita a 45 000 caracteres.
- Exportación manual a GitHub pendiente de aceptación docente.

### Conclusión preliminar basada en la medición

En el escenario de cinco ciclos ficticios, BlueDawg redujo el tiempo total reportado de 2 120 a 14,33 segundos, equivalente a una reducción del 99,32 %. El cumplimiento de avisos aumentó del 66,67 % al 100 %. El integrante reportó una reducción de un ciclo incorrecto a cero; este indicador queda sujeto a conciliación de las anotaciones manuales. Los datos indican una mejora de eficiencia en el escenario evaluado, sin demostrar por sí solos el cumplimiento de todos los requisitos.

La prueba RF06 confirmó que los dos ciclos sin cita recibieron su segundo aviso y los dos ciclos con cita no lo recibieron, sin duplicación en una segunda ejecución. Este resultado corresponde a cuatro ciclos controlados y no se suma a la medición inicial de cinco ciclos.

La prueba del motor confirmó la validación de dos ciclos correctos y el rechazo de dos incorrectos, la selección diferenciada de los calendarios y las dos fechas/etapas esperadas. La repetición no duplicó incidencias. Quedan aprobados RF01, RF02, RF03 y RF06 (4/11); RF04 y RNF02 tienen evidencia parcial.

Para cerrar la misión deben completarse las demás pruebas de aceptación pendientes, conciliar el indicador manual de errores, realizar la revisión cruzada, adjuntar evidencias y agregar la liga al video.

Video de demostración (2 minutos): PENDIENTE.
