# Misión 3. Ingeniería de requisitos

## BlueDawg - Caso 11: Veterinaria

## 1. Objetivo del sistema

Automatizar el seguimiento de vacunación de perros y gatos,
mediante el cálculo de próximas vacunas, el envío de
recordatorios y la generación de reportes mensuales.

## 2. Requisitos funcionales

| ID | Requisito | Se cumple si... | Prioridad |
|---|---|---|---|
| RF01 | Leer y validar los registros de mascotas, propietarios y vacunaciones. | Al recibir 10 registros, de los cuales 2 contienen errores, procesa los 8 válidos y registra los 2 incorrectos. | Debe |
| RF02 | Seleccionar el calendario de vacunación según la especie, vacuna y etapa correspondiente. | Con calendarios de prueba diferentes para perros y gatos, selecciona correctamente las reglas de cada mascota. | Debe |
| RF03 | Calcular la fecha de la próxima vacunación. | Con 5 registros y sus reglas de vacunación, obtiene las 5 fechas esperadas. | Debe |
| RF04 | Enviar el primer recordatorio por correo electrónico 7 días antes de la vacunación. | Con 3 vacunas programadas dentro de exactamente 7 días, envía los 3 recordatorios. | Debe |
| RF05 | Registrar las citas recibidas mediante un formulario. | Al recibir una solicitud válida, la relaciona con la mascota y su ciclo de vacunación. | Debe |
| RF06 | Enviar un segundo recordatorio cuando falten 3 días y no exista una cita válida. | Con 4 mascotas próximas a vacunarse, de las cuales 2 tienen cita, envía el segundo aviso únicamente a las otras 2. | Debe |
| RF07 | Identificar las vacunas vencidas que todavía no han sido aplicadas. | Con 5 registros, de los cuales 2 están vencidos y pendientes de aplicación, identifica correctamente ambos, aunque tengan cita. | Debe |
| RF08 | Generar y enviar un reporte mensual de vacunas vencidas. | En la primera ejecución exitosa del mes, genera un reporte con todos los casos vencidos detectados y lo envía al responsable. | Debe |

## 3. Requisitos no funcionales

| ID | Requisito | Se cumple si... | Prioridad |
|---|---|---|---|
| RNF01 | Disponibilidad y autonomía. | El proceso se ejecuta mediante un disparador en la nube sin necesidad de mantener encendida una computadora local. | Debe |
| RNF02 | Integridad y confiabilidad. | Al ejecutar dos veces el proceso con los mismos datos, no se duplican las notificaciones enviadas ni los reportes mensuales. | Debe |
| RNF03 | Seguridad de la información. | El repositorio no contiene contraseñas, tokens, credenciales ni datos personales reales. | Debe |

## 4. Reglas de negocio

- RN01: Cada mascota debe contar con un identificador único.
- RN02: Las especies admitidas son perros y gatos.
- RN03: Los calendarios de vacunación serán configurables.
- RN04: El primer recordatorio se enviará 7 días antes.
- RN05: El segundo recordatorio se enviará 3 días antes,
  siempre que no exista una cita válida.
- RN06: Una cita no equivale a una vacunación aplicada.
- RN07: Una vacuna estará vencida cuando su fecha prevista
  sea anterior a la fecha actual y siga pendiente.
- RN08: El reporte mensual incluirá todas las vacunas
  vencidas pendientes en la fecha de generación.
- RN09: Los registros incorrectos se documentarán sin
  detener el procesamiento de los registros válidos.
- RN10: Cada recordatorio se enviará una sola vez por
  ciclo de vacunación durante el funcionamiento normal.
- RN11: Las fechas se calcularán utilizando días
  naturales y la zona horaria America/Mexico_City.
- RN12: los avisos omitidos podrán recuperarse hasta el día de vencimiento, pero el segundo aviso requerirá que el primero se haya enviado en una fecha anterior. Así evitaremos enviar ambos el mismo día.
- RN13: Una cita válida debe corresponder al ciclo
  de vacunación, coincidir con los datos registrados
  del propietario y tener una fecha no transcurrida.

## 5. Alcance

El sistema automatizará exclusivamente el seguimiento
de vacunación veterinaria.

No incluye diagnósticos, prescripciones, facturación,
inventarios ni administración general de la clínica.

El registro de citas no incluye la administración
de capacidad u horarios del personal veterinario.

Los calendarios empleados durante las pruebas serán
ficticios y configurables. En una implementación real
deberán ser autorizados por un profesional veterinario.

## 6. Actores del sistema

- Propietario de la mascota.
- Personal veterinario.
- Responsable de la clínica.
- Disparador automático de Google Apps Script.
- Servicio de correo electrónico.
