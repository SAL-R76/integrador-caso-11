// BlueDawg - Módulo 06. Reporte mensual al buzón de prueba.
// Reutiliza el motor, las citas, los estados de envío y el bloqueo del módulo 05.
function bdFechaReporte(dia) {
  return new Date(dia * BD_DIA_MS).toISOString().slice(0, 10);
}

class GeneradorReportes {
  constructor(repositorio, correo = MailApp) {
    this.repositorio = repositorio;
    this.correo = correo;
    this.gestorCitas = new GestorCitas(repositorio);
  }

  periodoDe(hoy) { return bdFechaReporte(hoy).slice(0, 7); }

  buscarPeriodo(periodo, historial) {
    return historial.filter(r => {
      const p = r.periodo instanceof Date ? Utilities.formatDate(r.periodo, BD_ZONA, 'yyyy-MM') : bdTexto(r.periodo);
      return p === periodo;
    });
  }

  construirReporte(motor, citas) {
    const periodo = this.periodoDe(motor.hoy);
    const vencidas = motor.vencidas.slice().sort((a, b) =>
      a.diasRestantes - b.diasRestantes || a.vacunacion.idVacunacion.localeCompare(b.vacunacion.idVacunacion));
    const perros = vencidas.filter(c => c.mascota.especie === 'PERRO').length;
    const gatos = vencidas.filter(c => c.mascota.especie === 'GATO').length;
    const lineas = [
      'BLUEDAWG | Reporte mensual de vacunas vencidas',
      'MENSAJE DE PRUEBA. Datos ficticios de demostración.', '',
      'Periodo: ' + periodo, 'Fecha de corte: ' + bdFechaReporte(motor.hoy),
      'Total de ciclos vencidos: ' + vencidas.length,
      'Perros (ciclos): ' + perros, 'Gatos (ciclos): ' + gatos,
      'Vacunaciones inválidas o ambiguas excluidas: ' + motor.invalidas,
      'Errores detectados por el motor: ' + motor.errores.length, '',
      'DETALLE DE CASOS VENCIDOS'
    ];
    if (!vencidas.length) lineas.push('No se detectaron vacunas vencidas entre los registros válidos.');
    vencidas.forEach((c, i) => {
      const v = c.vacunacion;
      lineas.push('', (i + 1) + '. ' + c.mascota.nombre + ' | ' + c.mascota.especie,
        'Identificador: ' + v.idVacunacion, 'Propietario: ' + c.propietario.nombre,
        'Vacuna: ' + v.vacuna, 'Etapa pendiente: ' + v.etapaProxima,
        'Fecha de vencimiento: ' + bdFechaReporte(v.diaProximo),
        'Días de retraso: ' + (-c.diasRestantes),
        'Cita válida: ' + (this.gestorCitas.tieneCitaValida(c, motor.hoy, citas) ? 'SÍ' : 'NO'));
    });
    lineas.push('', 'Una cita no equivale a una vacuna aplicada.',
      'El reporte corresponde al estado de los datos al momento del corte.',
      'Si hay registros excluidos, revisar la hoja Errores.', '', 'Equipo BlueDawg');
    return { periodo, total: vencidas.length, perros, gatos, detalle: lineas.join('\n') };
  }

  // Invocar con el bloqueo de script ya adquirido; no adquirirlo aquí de nuevo.
  procesar(motor, citas, destinatario) {
    destinatario = bdCorreoUnico(destinatario);
    const periodo = this.periodoDe(motor.hoy);
    const previos = this.buscarPeriodo(periodo, this.repositorio.leerRegistros('Reportes'));
    if (previos.length) {
      // Cualquier reserva, estado desconocido o envío incierto bloquea reenvíos.
      const confirmado = previos.length === 1 && bdCodigo(previos[0].estado) === BD_ENVIO_OK;
      return { periodo, estado: confirmado ? 'YA_ENVIADO' : 'REQUIERE_REVISION', enviados: 0 };
    }
    const reporte = this.construirReporte(motor, citas);
    // El esquema actual guarda el reporte en una sola celda. No truncar ni enviar un reporte parcial.
    if (reporte.detalle.length > 45000) {
      this.repositorio.registrarErrores([{ origen: 'Reportes', id: periodo, motivo: 'Reporte supera el límite de diseño de 45000 caracteres; se requiere otro formato.' }]);
      throw new Error('Reporte demasiado extenso para el formato actual. No se envió.');
    }
    if (this.correo.getRemainingDailyQuota() < 1) return { periodo, estado: 'SIN_CUOTA', enviados: 0 };
    const hoja = this.repositorio.obtenerHoja('Reportes');
    const fila = hoja.getLastRow() + 1;
    const rango = hoja.getRange(fila, 1, 1, BD_ESQUEMA.Reportes.length);
    hoja.getRange(fila, 1).setNumberFormat('@'); // Periodo literal yyyy-MM, no fecha automática.
    const fecha = new Date();
    const valores = estado => [[periodo, fecha, reporte.total, reporte.detalle, estado]];
    rango.setValues(valores(BD_ENVIO_RESERVADO));
    SpreadsheetApp.flush();
    try {
      this.correo.sendEmail({ to: destinatario, subject: '[PRUEBA] BlueDawg | Reporte de vacunas vencidas - ' + periodo,
        body: reporte.detalle, name: 'BlueDawg' });
      rango.setValues(valores(BD_ENVIO_OK));
      SpreadsheetApp.flush();
      return { periodo, estado: BD_ENVIO_OK, enviados: 1, total: reporte.total };
    } catch (error) {
      // No reenviar a ciegas si el servicio pudo aceptar el correo antes del fallo.
      rango.setValues(valores(BD_ENVIO_INCIERTO));
      SpreadsheetApp.flush();
      this.repositorio.registrarErrores([{ origen: 'Reportes', id: periodo,
        motivo: 'Envío o confirmación del reporte inciertos; revisar manualmente antes de reintentar.' }]);
      return { periodo, estado: BD_ENVIO_INCIERTO, enviados: 0 };
    }
  }
}

function previsualizarReporteMensual() {
  return bdConBloqueoCitas(() => {
    const { repo, motor, citas } = bdPrepararNotificaciones();
    const gestor = new GeneradorReportes(repo);
    const reporte = gestor.construirReporte(motor, citas);
    const previos = gestor.buscarPeriodo(reporte.periodo, repo.leerRegistros('Reportes'));
    console.log(reporte.detalle);
    console.log('Historial del periodo: ' + (previos.length ? previos.map(r => r.estado).join(', ') : 'sin reporte'));
    console.log('Previsualización: no se enviaron correos ni se escribió en Reportes.');
    return reporte;
  });
}

function procesarReporteMensual() {
  return bdConBloqueoCitas(() => {
    const destinatario = bdCorreoUnico(PropertiesService.getScriptProperties().getProperty(BD_CORREO_PRUEBA));
    const { repo, motor, citas } = bdPrepararNotificaciones();
    const resultado = new GeneradorReportes(repo).procesar(motor, citas, destinatario);
    console.log('Periodo: ' + resultado.periodo);
    console.log('Estado del reporte: ' + resultado.estado);
    console.log('Reportes enviados: ' + resultado.enviados);
    return resultado;
  });
}

// Pruebas deterministas en memoria: no consultan hojas ni envían correos reales.
function probarReglasReportes() {
  const gestor = new GeneradorReportes({}, {});
  const hoy = bdDiaCivil('2026-12-15');
  const ciclo = (id, especie, dias) => ({ estado: 'VENCIDA', diasRestantes: -dias,
    vacunacion: { idVacunacion: id, diaProximo: hoy - dias, vacuna: 'VACUNA_DEMO', etapaProxima: 'DOSIS_2' },
    mascota: { nombre: id, especie }, propietario: { nombre: 'Persona de prueba', correo: 'propietario1@example.com' } });
  const motor = { hoy, vencidas: [ciclo('V001', 'PERRO', 3), ciclo('V002', 'GATO', 9)], invalidas: 1, errores: [{}] };
  const cita = { id_cita: 'TEST', id_vacunacion: 'V002', correo_propietario: 'propietario1@example.com', fecha_cita: '2026-12-17', estado: 'AGENDADA' };
  const r = gestor.construirReporte(motor, [cita]);
  const historial = [{ periodo: '2026-12', estado: BD_ENVIO_OK }, { periodo: '2026-11', estado: BD_ENVIO_INCIERTO }];
  const cero = gestor.construirReporte({ ...motor, vencidas: [] }, []);
  const pruebas = [
    ['Periodo correcto', r.periodo === '2026-12'],
    ['Total de vencidas', r.total === 2],
    ['Calendarios por especie', r.perros === 1 && r.gatos === 1],
    ['Orden por mayor retraso', r.detalle.indexOf('Identificador: V002') < r.detalle.indexOf('Identificador: V001')],
    ['Vencida con cita incluida', r.detalle.includes('Cita válida: SÍ') && r.total === 2],
    ['Vencida sin cita incluida', r.detalle.includes('Cita válida: NO')],
    ['Fecha y retraso correctos', r.detalle.includes('2026-12-06') && r.detalle.includes('Días de retraso: 9')],
    ['Reporte sin vencidas', cero.total === 0 && cero.detalle.includes('No se detectaron')],
    ['Historial del mes', gestor.buscarPeriodo('2026-12', historial).length === 1],
    ['Nuevo periodo sin historial', gestor.buscarPeriodo('2027-01', historial).length === 0],
    ['Historial incierto reconocido', gestor.buscarPeriodo('2026-11', historial)[0].estado === BD_ENVIO_INCIERTO],
    ['Registros inválidos visibles', r.detalle.includes('excluidas: 1')]
  ];
  for (const [nombre, pasa] of pruebas) console.log((pasa ? 'OK' : 'FALLO') + ' | ' + nombre);
  const correctas = pruebas.filter(p => p[1]).length;
  console.log('Pruebas correctas: ' + correctas + '/' + pruebas.length + '. No se enviaron correos.');
  if (correctas !== pruebas.length) throw new Error('Hay pruebas de reportes fallidas.');
  return correctas;
}
