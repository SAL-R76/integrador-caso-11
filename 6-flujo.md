# Misión 6. Desarrollo de la automatización

**BlueDawg — Caso 11: Veterinaria**

## 1. Objetivo

Ejecutar automáticamente el seguimiento de vacunación de perros y gatos en Google Apps Script, utilizando Google Sheets para los datos, Google Forms para las solicitudes de citas y MailApp para los avisos y reportes.

## 2. Flujo diseñado antes de la construcción

```mermaid
flowchart TD
    A([Disparador diario]) --> B[Adquirir bloqueo]
    B --> C[Leer y validar registros]
    C --> D{Hay registros incorrectos?}
    D -- Sí --> E[Registrar errores]
    D -- No --> F[Seleccionar reglas por especie, vacuna y etapa]
    E --> F
    F --> G[Calcular fechas y determinar ciclos activos]
    G --> H[Procesar solicitudes de citas]
    H --> I[Evaluar cada ciclo activo]
    I --> J{Corresponde aviso según fecha e historial?}
    J -- Sí --> K{Es segundo aviso y existe cita válida?}
    K -- Sí --> M[Continuar sin enviar]
    K -- No --> L[Enviar y registrar aviso]
    J -- No --> M
    L --> N[Actualizar estados y detectar vencimientos]
    M --> N
    N --> O{Quedan ciclos por evaluar?}
    O -- Sí --> I
    O -- No --> P{Reporte del mes pendiente?}
    P -- Sí --> Q[Generar y enviar reporte de vencidas]
    P -- No --> R[Guardar resultados y liberar bloqueo]
    Q --> R
    R --> S([Fin])
```

Si no hay ciclos válidos se pasa directamente a la evaluación del reporte. Si no se obtiene el bloqueo, se omite la ejecución. Un fallo inesperado debe liberar el bloqueo y quedar registrado; un envío incierto se conserva para revisión, sin reintento ciego.

## 3. Reglas operativas

- Disparador diario en la franja de las 08:00 a las 09:00, zona America/Mexico_City.
- Primer aviso: siete días antes; recuperar avisos omitidos hasta el vencimiento inclusive.
- Segundo aviso: tres días antes o después hasta el vencimiento inclusive, si el primer aviso se envió en una fecha anterior y no hay cita válida.
- Una cita no equivale a una aplicación. Una aplicación posterior válida cierra el ciclo anterior de la misma mascota y vacuna.
- Las fechas se calculan con días naturales y calendarios configurables por especie, vacuna y etapa.
- El reporte mensual contiene todos los ciclos activos vencidos, incluso si tienen cita. Se genera en la primera ejecución exitosa del mes que pueda enviarlo, incluso si hay cero vencimientos.
- Las notificaciones se identifican por ciclo y tipo; los reportes, por periodo. Los errores de datos no impiden procesar registros válidos.
- Las pruebas usan datos ficticios y no envían a destinatarios no controlados.

## 4. Módulos y estado

| Módulo | Función | Estado inicial |
|---|---|---|
| 01 | Inicialización de ocho hojas | Preparado para probar |
| 02 | Datos ficticios | Preparado para probar |
| 03 | Validación y motor de vacunación | Completado |
| 04 | Gestión de citas | Completado |
| 05 | Notificaciones | Completado |
| 06 | Reportes | Completado |
| 07 | Integración y disparadores definitivos | Completado |

## 5. Control de versiones y demostración

Cada archivo implementado se copia desde Apps Script a la carpeta `flujo/` del repositorio, junto con el manifiesto real `appsscript.json`. Se registra un commit por cambio. La exportación manual es una decisión provisional documentada en la Misión 5 y su aceptación por el docente queda por confirmar.

La demostración y el enlace al video se incorporarán después de completar las pruebas. Este documento describe el diseño; no acredita todavía la ejecución del flujo completo.
## 6. Integración definitiva

Se implementaron los siete módulos de BlueDawg.

El proceso diario se ejecuta mediante un activador
de Google Apps Script entre las 08:00 y las 09:00,
en la zona horaria America/Mexico_City.

El registro de citas dispone de un segundo activador
que se ejecuta al recibir respuestas de Google Forms.

Se realizó una demostración automática utilizando
un nuevo registro ficticio de vacunación, comprobando
el cálculo de fechas, el envío de un recordatorio,
la actualización de Google Sheets y la eliminación
del activador temporal de demostración.

Los correos se envían exclusivamente al destinatario
de prueba configurado, sin utilizar datos personales
reales de los propietarios.
