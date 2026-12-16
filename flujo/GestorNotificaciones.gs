// BlueDawg - Módulo 05. Envíos reales SOLO al buzón de prueba configurado.
const BD_CORREO_PRUEBA = 'BD_CORREO_PRUEBA';
const BD_AVISO_1 = 'PRIMER_AVISO';
const BD_AVISO_2 = 'SEGUNDO_AVISO';
const BD_ENVIO_OK = 'ENVIADA_PRUEBA';
const BD_ENVIO_RESERVADO = 'EN_CURSO_PRUEBA';
const BD_ENVIO_INCIERTO = 'INCIERTA_PRUEBA';

function bdCorreoUnico(valor) {
  const correo = bdTexto(valor).toLowerCase();
  // Una sola dirección, sin listas, nombres de presentación ni separadores.
  if (!/^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(correo) ||
      /@(example\.(com|net|org)|[^@]+\.invalid|[^@]+\.test)$/i.test(correo)) {
    throw new Error('Configura un único correo real bajo tu control en BD_CORREO_PRUEBA.');
  }
  return correo;
}

class Notificacion {
  constructor(r) {
    this.idVacunacion = bdCodigo(r.id_vacunacion);
    this.tipo = bdCodigo(r.tipo);
    this.diaEnvio = bdDiaCivil(r.fecha_envio);
    this.estado = bdCodigo(r.estado);
  }
}

class GestorNotificaciones {
  constructor(repositorio, correo = MailApp) {
    this.repositorio = repositorio;
    this.correo = correo;
    this.gestorCitas = new GestorCitas(repositorio);
  }

  decidirAviso(ciclo, hoy, historial, citas) {
    const dias = ciclo.diasRestantes;
    if (ciclo.estado !== 'PENDIENTE' || !Number.isInteger(dias) || dias < 0 || dias > 7) return null;
    const registros = historial.map(r => new Notificacion(r))
      .filter(n => n.idVacunacion === ciclo.vacunacion.idVacunacion);
    const primeros = registros.filter(n => n.tipo === BD_AVISO_1);
    const segundos = registros.filter(n => n.tipo === BD_AVISO_2);
    // Cualquier reserva o envío incierto bloquea reenvíos automáticos.
    if (!primeros.length && !segundos.length) return BD_AVISO_1;
    if (segundos.length || primeros.length !== 1 || dias > 3) return null;
    const primero = primeros[0];
    if (primero.estado !== BD_ENVIO_OK || primero.diaEnvio === null || primero.diaEnvio >= hoy) return null;
    if (this.gestorCitas.tieneCitaValida(ciclo, hoy, citas)) return null;
    return BD_AVISO_2;
  }

  construirMensaje(ciclo, tipo, enlace, destinatario) {
    const v = ciclo.vacunacion;
    const mascota = ciclo.mascota;
    const propietario = ciclo.propietario;
    const fecha = new Date(v.diaProximo * BD_DIA_MS).toISOString().slice(0, 10);
    const nombreAviso = tipo === BD_AVISO_1 ? 'Recordatorio de vacunación' : 'Segundo recordatorio de vacunación';
    const introduccion = tipo === BD_AVISO_1
      ? 'Te recordamos la próxima fecha de vacunación de tu mascota.'
      : 'Todavía no detectamos una cita válida para este ciclo de vacunación. Te invitamos a registrar una solicitud.';
    const body = [
      'BLUEDAWG | Seguimiento de vacunación', '',
      'MENSAJE DE PRUEBA. No se envió al propietario registrado.', '',
      'Hola, ' + propietario.nombre + ':', '', introduccion, '',
      'Mascota: ' + mascota.nombre, 'Especie: ' + mascota.especie,
      'Vacuna: ' + v.vacuna, 'Próxima etapa: ' + v.etapaProxima,
      'Fecha prevista: ' + fecha, 'Días restantes: ' + ciclo.diasRestantes,
      'Identificador de vacunación: ' + v.idVacunacion,
      'Correo registrado para el formulario: ' + propietario.correo, '',
      'Registra tu solicitud de cita aquí:', enlace, '',
      'El registro de una cita no confirma disponibilidad ni equivale a una vacuna aplicada.',
      'Datos ficticios para demostración académica; no son indicaciones médicas.', '',
      'Saludos,', 'Equipo BlueDawg'
    ].join('\n');
    return { to: destinatario, subject: '[PRUEBA] BlueDawg | ' + nombreAviso + ' - ' + mascota.nombre.replace(/[\r\n]/g, ' '), body, name: 'BlueDawg' };
  }

  // Previsualización sin escribir historial ni enviar correo.
  planificar(motor, citas, historial) {
    return motor.ciclos.map(ciclo => ({ ciclo, tipo: this.decidirAviso(ciclo, motor.hoy, historial, citas) })).filter(p => p.tipo);
  }

  // Llamar con bloqueo de script adquirido por el coordinador.
  procesar(motor, citas, enlace, destinatario) {
    destinatario = bdCorreoUnico(destinatario);
    if (!/^https:\/\/docs\.google\.com\/forms\//.test(enlace)) throw new Error('Enlace de formulario inválido.');
    const historial = this.repositorio.leerRegistros('Notificaciones');
    const plan = this.planificar(motor, citas, historial);
    const hoja = this.repositorio.obtenerHoja('Notificaciones');
    const resumen = { previstos: plan.length, enviados: 0, sinCuota: 0, inciertos: 0 };
    for (const { ciclo, tipo } of plan) {
      if (this.correo.getRemainingDailyQuota() < 1) { resumen.sinCuota++; continue; }
      const mensaje = this.construirMensaje(ciclo, tipo, enlace, destinatario);
      const id = ciclo.vacunacion.idVacunacion;
      const fila = hoja.getLastRow() + 1;
      const rango = hoja.getRange(fila, 1, 1, BD_ESQUEMA.Notificaciones.length);
      // Guardar reserva ANTES de enviar; si hay una interrupción no se reenvía a ciegas.
      rango.setValues([[id, tipo, new Date(), BD_ENVIO_RESERVADO]]);
      SpreadsheetApp.flush();
      try {
        this.correo.sendEmail(mensaje);
        rango.setValues([[id, tipo, new Date(), BD_ENVIO_OK]]);
        SpreadsheetApp.flush();
        resumen.enviados++;
      } catch (error) {
        resumen.inciertos++;
        // Incluso si falla la actualización, la reserva anterior bloquea duplicados.
        rango.setValues([[id, tipo, new Date(), BD_ENVIO_INCIERTO]]);
        SpreadsheetApp.flush();
        this.repositorio.registrarErrores([{ origen: 'Notificaciones', id: id + ':' + tipo,
          motivo: 'Envío o confirmación inciertos; revisar manualmente antes de reintentar.' }]);
        console.warn(id + ' | ' + tipo + ' | envío incierto.');
      }
    }
    return resumen;
  }
}

// Reutiliza el bloqueo de citas para evitar concurrencia con el activador de Forms.
function bdPrepararNotificaciones() {
  const repo = bdRepositorioCitas();
  const formulario = bdAbrirFormularioCitas();
  const motor = new MotorVacunacion(repo).procesar();
  const citas = new GestorCitas(repo).importarFormulario(formulario, motor).citas;
  return { repo, formulario, motor, citas };
}

function previsualizarNotificaciones() {
  return bdConBloqueoCitas(() => {
    const { repo, motor, citas } = bdPrepararNotificaciones();
    const gestor = new GestorNotificaciones(repo);
    const plan = gestor.planificar(motor, citas, repo.leerRegistros('Notificaciones'));
    for (const ciclo of motor.ciclos) {
      const aviso = plan.find(p => p.ciclo === ciclo);
      console.log(ciclo.vacunacion.idVacunacion + ' | ' + ciclo.estado + ' | días: ' + ciclo.diasRestantes + ' | ' + (aviso ? aviso.tipo : 'SIN_AVISO'));
    }
    console.log('Avisos previstos: ' + plan.length + '. No se enviaron correos ni se escribió historial de notificaciones.');
    return plan.length;
  });
}

function procesarNotificaciones() {
  return bdConBloqueoCitas(() => {
    // Fallar antes de cualquier envío si el destinatario no está configurado.
    const correo = bdCorreoUnico(PropertiesService.getScriptProperties().getProperty(BD_CORREO_PRUEBA));
    const { repo, formulario, motor, citas } = bdPrepararNotificaciones();
    const gestor = new GestorNotificaciones(repo);
    const r = gestor.procesar(motor, citas, formulario.getPublishedUrl(), correo);
    console.log('Avisos previstos: ' + r.previstos);
    console.log('Correos de prueba enviados: ' + r.enviados);
    console.log('Omitidos por cuota: ' + r.sinCuota);
    console.log('Envíos inciertos: ' + r.inciertos);
    return r;
  });
}

// Pruebas deterministas en memoria. No consultan ni modifican hojas, no envían correo.
function probarReglasNotificaciones() {
  const gestor = new GestorNotificaciones({}, {});
  const hoy = bdDiaCivil('2026-12-15');
  const ciclo = (dias, estado = 'PENDIENTE') => ({ estado, diasRestantes: dias,
    vacunacion: { idVacunacion: 'DEMO-TEST', diaProximo: hoy + dias },
    propietario: { correo: 'propietario1@example.com' } });
  const aviso = (tipo, fecha, estado = BD_ENVIO_OK) => ({ id_vacunacion: 'DEMO-TEST', tipo, fecha_envio: fecha, estado });
  const primero = aviso(BD_AVISO_1, '2026-12-11');
  const cita = { id_cita: 'TEST', id_vacunacion: 'DEMO-TEST', correo_propietario: 'propietario1@example.com', fecha_cita: '2026-12-17', estado: 'AGENDADA' };
  const casos = [
    ['Primer aviso a 7 días', ciclo(7), [], [], BD_AVISO_1],
    ['Recuperación del primero a 3 días', ciclo(3), [], [], BD_AVISO_1],
    ['Segundo aviso sin cita', ciclo(3), [primero], [], BD_AVISO_2],
    ['Segundo aviso omitido por cita', ciclo(3), [primero], [cita], null],
    ['Cita vencida no bloquea el segundo', ciclo(3), [primero], [{ ...cita, fecha_cita: '2026-12-14' }], BD_AVISO_2],
    ['No repetir primer aviso', ciclo(7), [primero], [], null],
    ['No enviar ambos avisos el mismo día', ciclo(3), [aviso(BD_AVISO_1, '2026-12-15')], [], null],
    ['No repetir segundo aviso', ciclo(2), [primero, aviso(BD_AVISO_2, '2026-12-14')], [], null],
    ['Primer aviso incierto bloquea reenvío', ciclo(3), [aviso(BD_AVISO_1, '2026-12-11', BD_ENVIO_INCIERTO)], [], null],
    ['No avisar vencida', ciclo(-1, 'VENCIDA'), [], [], null],
    ['No avisar completada', ciclo(3, 'COMPLETADA'), [], [], null],
    ['Aún faltan 20 días', ciclo(20), [], [], null],
    ['Recuperación del segundo el día límite', ciclo(0), [primero], [], BD_AVISO_2],
    ['Reserva de segundo aviso bloquea reenvío', ciclo(2), [primero, aviso(BD_AVISO_2, '2026-12-14', BD_ENVIO_RESERVADO)], [], null]
  ];
  let correctas = 0;
  for (const [nombre, c, h, citas, esperado] of casos) {
    const obtenido = gestor.decidirAviso(c, hoy, h, citas);
    const pasa = obtenido === esperado;
    if (pasa) correctas++;
    console.log((pasa ? 'OK' : 'FALLO') + ' | ' + nombre + ' | esperado: ' + esperado + ' | obtenido: ' + obtenido);
  }
  console.log('Pruebas correctas: ' + correctas + '/' + casos.length + '. No se enviaron correos.');
  if (correctas !== casos.length) throw new Error('Hay pruebas de notificaciones fallidas.');
  return correctas;
}
