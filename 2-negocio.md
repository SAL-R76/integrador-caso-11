# Misión 2. Modelo de negocio

## Proyecto BlueDawg - Caso 11

## 1. Descripción del negocio

El cliente es una clínica veterinaria dedicada a proporcionar
servicios de salud animal, principalmente a perros y gatos,
mediante consultas, vacunaciones y tratamientos preventivos.

## 2. Problemática

El seguimiento manual de los calendarios de vacunación
requiere que el personal consulte los expedientes, calcule
fechas, contacte a los propietarios y elabore reportes.

Este proceso puede provocar errores de cálculo, omisión
de recordatorios, registros desactualizados y confusión
entre los calendarios de vacunación de perros y gatos.

## 3. Propuesta de solución

BlueDawg es un sistema de automatización en la nube
orientado al seguimiento de vacunación veterinaria.

El sistema seleccionará el calendario correspondiente
a cada especie, calculará las próximas fechas de vacunación,
enviará un primer recordatorio siete días antes y realizará
un segundo aviso cuando no exista una cita agendada.

Además, generará un reporte mensual de vacunas vencidas.

## 4. Business Model Canvas

| Bloque | Descripción |
|---|---|
| Segmentos de clientes | Propietarios de perros y gatos que requieren servicios veterinarios. |
| Propuesta de valor | Atención preventiva, seguimiento oportuno y recordatorios personalizados de vacunación. |
| Canales | Clínica física, teléfono, correo electrónico y formularios digitales. |
| Relación con clientes | Atención personalizada, comunicación y seguimiento preventivo. |
| Fuentes de ingresos | Consultas, vacunaciones, tratamientos y venta de productos veterinarios. |
| Recursos clave | Personal veterinario, instalaciones, vacunas, expedientes y sistema BlueDawg. |
| Actividades clave | Consultas, vacunación, tratamientos, registro y seguimiento de pacientes. |
| Socios clave | Proveedores de vacunas, laboratorios y distribuidores veterinarios. |
| Estructura de costos | Salarios, renta, medicamentos, vacunas, equipo, servicios y administración. |

## 5. Proceso actual (AS-IS)

1. Registrar la vacunación aplicada.
2. Consultar el calendario correspondiente a la especie.
3. Calcular manualmente la próxima fecha.
4. Consultar los datos del propietario.
5. Enviar recordatorios manualmente.
6. Verificar si existe una cita agendada.
7. Elaborar un reporte mensual.

## 6. Proceso propuesto (TO-BE)

1. Registrar la vacunación en una hoja de cálculo.
2. Ejecutar automáticamente el proceso en la nube.
3. Leer y validar la información de los pacientes.
4. Seleccionar el calendario de vacunación correspondiente.
5. Calcular la próxima fecha de vacunación.
6. Enviar recordatorios según las reglas establecidas.
7. Consultar el estado de las citas.
8. Identificar vacunas vencidas.
9. Generar y enviar el reporte mensual.

## 7. Estimación del ahorro operativo

Para el análisis inicial se considera un escenario
hipotético de 50 operaciones semanales.

| Indicador | Proceso manual | Proceso automatizado |
|---|---:|---:|
| Operaciones semanales | 50 | 50 |
| Tiempo administrativo por operación | 5 minutos | 0.5 minutos |
| Tiempo semanal | 250 minutos | 25 minutos |

Tiempo manual semanal = 50 x 5 = 250 minutos.

Tiempo automatizado estimado = 50 x 0.5 = 25 minutos.

Ahorro semanal = 250 - 25 = 225 minutos (3.75 horas).

Ahorro mensual estimado = 3.75 x 4 = 15 horas.

Reducción estimada del tiempo administrativo = 90%.

Los valores anteriores son estimaciones preliminares,
no mediciones reales. Se comprobarán mediante las pruebas
de calidad de la Misión 7.

## 8. Beneficios esperados

- Reducción de tareas administrativas repetitivas.
- Disminución de errores en el cálculo de fechas.
- Mayor consistencia en el envío de recordatorios.
- Mejor seguimiento de los pacientes.
- Disponibilidad de reportes actualizados.
- Ejecución automática sin depender de una computadora local.

## 9. Alcance

BlueDawg automatizará exclusivamente el seguimiento
de vacunación de perros y gatos.

No realizará diagnósticos médicos, prescripciones,
facturación, control de inventarios ni administración
general de la clínica.

Las reglas de vacunación serán configurables según
los calendarios proporcionados o autorizados por el
responsable veterinario.
