# Misión 4. Modelo de análisis

**BlueDawg — Caso 11: Veterinaria**

## 1. Alcance y arquitectura

BlueDawg automatiza el seguimiento de vacunación de perros y gatos. Google Sheets almacena los datos, Google Forms recibe solicitudes de citas, Google Apps Script ejecuta las reglas mediante JavaScript y MailApp entrega los avisos y reportes por correo. GitHub conserva el código y la documentación; no es necesario para la ejecución diaria.

El personal registra las mascotas y las aplicaciones de vacunas. El seguimiento posterior es automático. No se desarrollará una interfaz web propia ni se gestionará la capacidad de atención de la clínica.

```mermaid
flowchart TD
    V[Personal veterinario] --> S[(Google Sheets)]
    P[Propietario] --> F[Google Forms]
    F --> S
    T[Disparador diario] --> B[BlueDawg - Apps Script]
    S <--> B
    B --> M[MailApp]
    M --> P
    M --> R[Responsable de la clínica]
    B -. Exportación manual .-> G[GitHub]
```

## 2. Diagrama de casos de uso

| Actor | Participación |
|---|---|
| Personal veterinario | Proporciona los registros de mascotas y vacunas aplicadas. |
| Propietario | Recibe recordatorios y registra solicitudes de citas. |
| Responsable de la clínica | Recibe reportes mensuales de vacunas vencidas. |
| Disparador automático | Inicia el procesamiento diario en la nube. |
| Servicio de correo | Entrega los avisos y reportes. |

Representación de casos de uso mediante Mermaid (óvalos para funcionalidades y rectángulos para actores):

```mermaid
flowchart LR
    P[Propietario]
    V[Personal veterinario]
    R[Responsable de la clínica]
    T[Disparador automático]
    C[Servicio de correo]
    subgraph BD[BlueDawg]
        U1([CU01 - Leer y validar registros])
        U2([CU02 - Seleccionar calendario])
        U3([CU03 - Calcular próxima vacuna])
        U4([CU04 - Enviar primer aviso])
        U5([CU05 - Registrar cita])
        U6([CU06 - Enviar segundo aviso])
        U7([CU07 - Detectar vencimientos])
        U8([CU08 - Generar reporte mensual])
    end
    V --- U1
    T --- U1
    T --- U2
    T --- U3
    T --- U4
    T --- U5
    T --- U6
    T --- U7
    T --- U8
    P --- U5
    P --- U4
    P --- U6
    C --- U4
    C --- U6
    C --- U8
    R --- U8
```

| ID | Resultado esperado |
|---|---|
| CU01 | Datos válidos disponibles para el procesamiento y errores registrados. |
| CU02 | Regla correspondiente a especie, vacuna y etapa. |
| CU03 | Fecha prevista y etapa de la próxima aplicación. |
| CU04 | Primer correo de recordatorio registrado en el historial. |
| CU05 | Solicitud de cita validada y asociada al ciclo de vacunación. |
| CU06 | Segundo correo solo cuando no exista cita válida. |
| CU07 | Identificación de ciclos pendientes con fecha vencida. |
| CU08 | Reporte mensual de vencimientos enviado al responsable. |

## 3. Diagrama de clases

Las clases de dominio representan los datos; las clases de servicio concentran las operaciones. Son un modelo de análisis para orientar la implementación en JavaScript, no una descripción de código ya construido.

```mermaid
classDiagram
    direction LR
    class Propietario {
        +String idPropietario
        +String nombre
        +String correo
        +tieneCorreoValido() Boolean
    }
    class Mascota {
        +String idMascota
        +String idPropietario
        +String nombre
        +String especie
        +esEspecieAdmitida() Boolean
    }
    class ReglaCalendario {
        +String especie
        +String vacuna
        +String etapaActual
        +int intervaloDias
        +String etapaSiguiente
        +coincide() Boolean
    }
    class Vacunacion {
        +String idVacunacion
        +String idMascota
        +String vacuna
        +String etapaAplicada
        +Date fechaAplicacion
        +Date fechaProxima
        +String etapaProxima
        +String estado
        +estaVencida() Boolean
    }
    class Cita {
        +String idCita
        +String idVacunacion
        +String correoPropietario
        +Date fechaCita
        +String estado
        +esValida() Boolean
    }
    class Notificacion {
        +String idVacunacion
        +String tipo
        +Date fechaEnvio
        +String estado
        +obtenerClave() String
    }
    class Reporte {
        +String periodo
        +Date fechaGeneracion
        +int totalVencidas
        +String estado
        +construirContenido() String
    }
    class RepositorioDatos {
        +leerRegistros()
        +guardarResultados()
        +registrarError()
        +consultarHistorial()
    }
    class Validador {
        +validarPropietario()
        +validarMascota()
        +validarVacunacion()
        +validarRegla()
    }
    class MotorVacunacion {
        +seleccionarRegla()
        +calcularFechaProxima()
        +identificarVencidas()
    }
    class GestorCitas {
        +procesarSolicitudes()
        +existeCitaValida() Boolean
    }
    class GestorNotificaciones {
        +evaluarRecordatorios()
        +enviarAviso()
        +yaFueEnviado() Boolean
    }
    class GeneradorReportes {
        +generarReporteMensual()
        +enviarReporte()
        +yaFueEnviado() Boolean
    }
    class BlueDawg {
        +ejecutarProcesoDiario()
        +configurarDisparadores()
    }
    Propietario "1" -- "0..*" Mascota : posee
    Mascota "1" -- "0..*" Vacunacion : historial
    ReglaCalendario "1" -- "0..*" Vacunacion : orienta calculo
    Vacunacion "1" -- "0..*" Cita : seguimiento
    Vacunacion "1" -- "0..*" Notificacion : avisos
    Reporte ..> Vacunacion : resume vencidas
    BlueDawg ..> RepositorioDatos
    BlueDawg ..> Validador
    BlueDawg ..> MotorVacunacion
    BlueDawg ..> GestorCitas
    BlueDawg ..> GestorNotificaciones
    BlueDawg ..> GeneradorReportes
    RepositorioDatos ..> Propietario
    RepositorioDatos ..> Mascota
    Validador ..> Vacunacion
    Validador ..> ReglaCalendario
    MotorVacunacion ..> ReglaCalendario
    MotorVacunacion ..> Vacunacion
    GestorCitas ..> Cita
    GestorNotificaciones ..> Notificacion
    GestorNotificaciones ..> GestorCitas
    GeneradorReportes ..> Reporte
```

## 4. Modelo de almacenamiento

Cada pestaña de Google Sheets representa una colección de registros. Los encabezados propuestos usan identificadores sin espacios ni acentos para facilitar su lectura desde JavaScript.

| Hoja | Encabezados propuestos | Clave |
|---|---|---|
| Propietarios | id_propietario, nombre, correo | id_propietario |
| Mascotas | id_mascota, id_propietario, nombre, especie | id_mascota |
| Calendarios | especie, vacuna, etapa_actual, intervalo_dias, etapa_siguiente | especie + vacuna + etapa_actual |
| Vacunaciones | id_vacunacion, id_mascota, vacuna, etapa_aplicada, fecha_aplicacion, fecha_proxima, etapa_proxima, estado | id_vacunacion |
| Citas | id_cita, id_vacunacion, correo_propietario, fecha_cita, estado | id_cita |
| Notificaciones | id_vacunacion, tipo, fecha_envio, estado | id_vacunacion + tipo |
| Reportes | periodo, fecha_generacion, total_vencidas, detalle, estado | periodo (AAAA-MM) |
| Errores | fecha, origen, id_registro, motivo | Registro de eventos; no requiere clave de negocio |

Google Forms creará una pestaña adicional para sus respuestas originales. Se mantendrá separada de Citas, que contiene únicamente los resultados del procesamiento. Cada respuesta se asociará a un identificador estable para evitar importarla dos veces.

### Relaciones y reglas de integridad

- Cada mascota referencia a un propietario existente. Las especies admitidas son PERRO y GATO.
- Cada vacunación referencia a una mascota existente. Una regla del calendario se busca mediante especie, vacuna y etapa aplicada.
- La fecha próxima se calcula sumando el intervalo en días naturales a la fecha de aplicación. La etapa próxima se obtiene de la regla seleccionada.
- Un registro de aplicación origina un ciclo de seguimiento de la próxima dosis; su identificador se conserva para citas y notificaciones.
- Para cada combinación mascota + vacuna, solo el ciclo del registro válido más reciente permanece activo. Una aplicación posterior cierra el ciclo anterior; los registros históricos se conservan. Los registros ambiguos o inconsistentes se reportan para revisión.
- Una cita válida debe referirse al ciclo activo, coincidir con el correo del propietario y tener fecha igual o posterior a la fecha actual. No sustituye la aplicación de la vacuna ni constituye una reserva de capacidad clínica.
- Las notificaciones se identifican por ciclo y tipo (AVISO_1 o AVISO_2). El reporte mensual se identifica por periodo. Los bloqueos y el historial evitarán duplicados en ejecuciones normales. Un envío cuyo resultado sea incierto quedará registrado para revisión, sin reintento automático ciego.
- Los calendarios de prueba son ficticios. El modelo inicial parte de una aplicación registrada; si los datos del docente incluyen primeras dosis sin historial, habrá que definir su fecha base y regla inicial antes de procesarlas.

### Estados del ciclo de vacunación

| Estado | Condición |
|---|---|
| PENDIENTE | Ciclo activo cuya fecha prevista es hoy o posterior. |
| VENCIDA | Ciclo activo cuya fecha prevista ya pasó. |
| COMPLETADA | Existe una nueva aplicación válida que cierra el ciclo. |

Una cita se almacena por separado: el ciclo puede estar VENCIDA incluso si existe una cita. Los avisos se registran también por separado.

## 5. Secuencia preliminar del flujo

1. El disparador diario inicia BlueDawg y se adquiere un bloqueo para evitar ejecuciones simultáneas.
2. Se leen y validan los registros de propietarios, mascotas, calendarios y vacunaciones; se documentan los errores.
3. Se selecciona la regla de calendario de cada ciclo activo y se calcula la fecha próxima.
4. Se importan y validan las respuestas del formulario de citas, sin duplicar solicitudes.
5. Se evalúan los avisos y se envían únicamente los que correspondan según el calendario, las citas y el historial.
6. Se actualizan los estados de vacunación y se identifican los vencimientos.
7. En la primera ejecución exitosa del mes que pueda generar el reporte, se prepara y envía el resumen de todos los vencimientos pendientes, incluyendo un reporte sin casos si corresponde.
8. Se persisten los resultados, el historial y los errores; se libera el bloqueo.

Para concretar RN12, se propone recuperar el primer aviso omitido desde siete días antes hasta el día de vencimiento. El segundo aviso puede recuperarse desde tres días antes hasta ese mismo día, siempre que el primer aviso ya se haya enviado en una fecha anterior y no exista cita válida. Después del vencimiento se reporta el atraso en vez de enviar recordatorios previos. Esta es una decisión de diseño adicional que deberá reflejarse en los requisitos antes de implementar.

## 6. Tabla de trazabilidad

| Requisito | Caso de uso | Clases responsables | Paso del flujo |
|---|---|---|---|
| RF01 | CU01 - Leer y validar registros | RepositorioDatos, Validador, Propietario, Mascota, Vacunacion | 2, 8 |
| RF02 | CU02 - Seleccionar calendario | MotorVacunacion, ReglaCalendario | 3 |
| RF03 | CU03 - Calcular próxima vacuna | MotorVacunacion, Vacunacion | 3 |
| RF04 | CU04 - Enviar primer aviso | GestorNotificaciones, Notificacion | 5 |
| RF05 | CU05 - Registrar cita | GestorCitas, Cita, RepositorioDatos | 4 |
| RF06 | CU06 - Enviar segundo aviso | GestorNotificaciones, GestorCitas, Notificacion | 5 |
| RF07 | CU07 - Detectar vencimientos | MotorVacunacion, Vacunacion | 6 |
| RF08 | CU08 - Generar reporte mensual | GeneradorReportes, Reporte | 7 |
| RNF01 | CU01 a CU08 - Ejecución autónoma | BlueDawg | 1 a 8 |
| RNF02 | CU04, CU05, CU06 y CU08 - Confiabilidad | BlueDawg, RepositorioDatos, GestorCitas, GestorNotificaciones, GeneradorReportes | 1, 4, 5, 7, 8 |
| RNF03 | CU01 a CU08 - Seguridad transversal | BlueDawg, RepositorioDatos, Validador | 1 a 8; revisión del repositorio |

Los identificadores RF y RNF corresponden al archivo 3-requisitos.md. Los datos reales y las credenciales no se publicarán en GitHub; las pruebas utilizarán registros ficticios y destinatarios controlados configurados fuera del código público.
