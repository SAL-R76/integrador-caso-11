// BlueDawg - Módulo 07. Coordinación general en modo de prueba.
// Los envíos se dirigen exclusivamente a BD_CORREO_PRUEBA.
class BlueDawg {
  constructor(repositorio, formulario, correo = MailApp) {
    this.repositorio = repositorio;
    this.formulario = formulario;
    this.correo = correo;
  }

  // Ejecutar con el bloqueo de script adquirido, sin invocar funciones que lo adquieran otra vez.
  ejecutar(destinatario) {
    destinatario = bdCorreoUnico(destinatario);
    const enlace = this.formulario.getPublishedUrl();
    if (!/^https:\/\/docs\.google\.com\/forms\//.test(enlace)) throw new Error('Enlace de formulario inválido.');
    bdItemsCita(this.formulario);
    // Verificar el esquema antes de procesar o enviar.
    Object.keys(BD_ESQUEMA).forEach(n => this.repositorio.obtenerHoja(n));
    const inicio = Date.now();
    const motor = new MotorVacunacion(this.repositorio).procesar();
    console.log('1 | Vacunaciones: ' + motor.total + '; pendientes: ' + motor.pendientes +
      '; vencidas: ' + motor.vencidas.length + '; completadas: ' + motor.completadas + '; inválidas: ' + motor.invalidas);
    const citas = new GestorCitas(this.repositorio).importarFormulario(this.formulario, motor);
    console.log('2 | Citas aceptadas: ' + citas.aceptadas + '; rechazadas: ' + citas.rechazadas + '; ya procesadas: ' + citas.omitidas);
    const avisos = new GestorNotificaciones(this.repositorio, this.correo).procesar(motor, citas.citas, enlace, destinatario);
    console.log('3 | Avisos previstos: ' + avisos.previstos + '; enviados: ' + avisos.enviados +
      '; sin cuota: ' + avisos.sinCuota + '; inciertos: ' + avisos.inciertos);
    const reporte = new GeneradorReportes(this.repositorio, this.correo).procesar(motor, citas.citas, destinatario);
    console.log('4 | Reporte: ' + reporte.periodo + '; estado: ' + reporte.estado + '; enviados: ' + reporte.enviados);
    const requiereRevision = avisos.inciertos > 0 || ['REQUIERE_REVISION', BD_ENVIO_INCIERTO].includes(reporte.estado);
    const pendienteCuota = avisos.sinCuota > 0 || reporte.estado === 'SIN_CUOTA';
    return { estado: requiereRevision ? 'REQUIERE_REVISION' : pendienteCuota ? 'PENDIENTE_CUOTA' : 'FINALIZADO',
      vacunaciones: motor.total, invalidas: motor.invalidas, vencidas: motor.vencidas.length,
      citasAceptadas: citas.aceptadas, citasRechazadas: citas.rechazadas, avisos, reporte,
      duracionMs: Date.now() - inicio };
  }
}

function ejecutarBlueDawg() {
  const bloqueo = LockService.getScriptLock();
  if (!bloqueo.tryLock(30000)) {
    console.warn('BlueDawg: ejecución omitida porque otro proceso tiene el bloqueo.');
    return { estado: 'OMITIDO_BLOQUEO' };
  }
  let repo;
  try {
    console.log('BlueDawg | INICIO | ' + Utilities.formatDate(new Date(), BD_ZONA, 'yyyy-MM-dd HH:mm:ss'));
    const destinatario = bdCorreoUnico(PropertiesService.getScriptProperties().getProperty(BD_CORREO_PRUEBA));
    repo = bdRepositorioCitas();
    const resultado = new BlueDawg(repo, bdAbrirFormularioCitas()).ejecutar(destinatario);
    SpreadsheetApp.flush();
    console.log('BlueDawg | ' + resultado.estado + ' | ' + resultado.duracionMs + ' ms de procesamiento');
    return resultado;
  } catch (error) {
    console.error('BlueDawg | FALLO | ' + error.message);
    if (repo) {
      try {
        repo.registrarErrores([{ origen: 'BlueDawg', id: Utilities.formatDate(new Date(), BD_ZONA, 'yyyy-MM-dd'),
          motivo: 'Fallo inesperado del flujo; consultar el historial de ejecuciones.' }]);
        SpreadsheetApp.flush();
      } catch (registroError) { console.error('No fue posible registrar el fallo en Errores.'); }
    }
    throw error;
  } finally { bloqueo.releaseLock(); }
}

// Instalar desde la cuenta propietaria. Repetir conserva un único activador diario.
function instalarDisparadorDiario() {
  return bdConBloqueoCitas(() => {
    bdCorreoUnico(PropertiesService.getScriptProperties().getProperty(BD_CORREO_PRUEBA));
    const repo = bdRepositorioCitas();
    Object.keys(BD_ESQUEMA).forEach(n => repo.obtenerHoja(n));
    bdItemsCita(bdAbrirFormularioCitas());
    const actuales = ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'ejecutarBlueDawg');
    if (actuales.some(t => t.getEventType() !== ScriptApp.EventType.CLOCK)) throw new Error('Existe un activador no horario para ejecutarBlueDawg; revisa Activadores.');
    // Recrear para garantizar la franja definida, incluso si se modificó manualmente.
    // Crear primero para conservar el anterior si la creación falla.
    ScriptApp.newTrigger('ejecutarBlueDawg').timeBased().atHour(8).everyDays(1).inTimezone(BD_ZONA).create();
    actuales.forEach(t => ScriptApp.deleteTrigger(t));
    console.log('BlueDawg: activador diario preparado, 08:00–09:00, ' + BD_ZONA + '.');
  });
}

// Demostración opcional: una ejecución automática, distinta del activador diario.
function programarDemoBlueDawg() {
  return bdConBloqueoCitas(() => {
    bdCorreoUnico(PropertiesService.getScriptProperties().getProperty(BD_CORREO_PRUEBA));
    if (ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'ejecutarDemoBlueDawg')) {
      console.log('Ya existe una demostración programada.'); return;
    }
    ScriptApp.newTrigger('ejecutarDemoBlueDawg').timeBased().after(60000).create();
    console.log('Demostración programada: se ejecutará automáticamente después de al menos 60 segundos.');
  });
}

function ejecutarDemoBlueDawg(e) {
  if (!e || !e.triggerUid) throw new Error('Usa programarDemoBlueDawg para programar esta función.');
  try { return ejecutarBlueDawg(); }
  finally {
    // Solo eliminar el activador de esta demostración, nunca los permanentes.
    ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'ejecutarDemoBlueDawg' &&
      String(t.getUniqueId()) === String(e.triggerUid)).forEach(t => ScriptApp.deleteTrigger(t));
  }
}
