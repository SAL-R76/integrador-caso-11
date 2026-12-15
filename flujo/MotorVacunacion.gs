// BlueDawg - Módulo 03. Sin envío de correos.
// Las fechas se comparan como días civiles en la zona de la clínica.
const BD_DIA_MS = 86400000;

function bdTexto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}
function bdCodigo(valor) { return bdTexto(valor).toUpperCase(); }
function bdClave(...partes) { return JSON.stringify(partes); }

function bdDiaCivil(valor) {
  const iso = valor instanceof Date && !isNaN(valor.getTime())
    ? Utilities.formatDate(valor, BD_ZONA, 'yyyy-MM-dd') : bdTexto(valor);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const ms = Date.parse(iso + 'T00:00:00Z');
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== iso) return null;
  return ms / BD_DIA_MS;
}
function bdFechaHoja(dia) {
  const iso = new Date(dia * BD_DIA_MS).toISOString().slice(0, 10);
  return Utilities.parseDate(iso + ' 12:00', BD_ZONA, 'yyyy-MM-dd HH:mm');
}

class Propietario {
  constructor(r) {
    this.idPropietario = bdCodigo(r.id_propietario);
    this.nombre = bdTexto(r.nombre);
    this.correo = bdTexto(r.correo).toLowerCase();
  }
  tieneCorreoValido() { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.correo); }
}
class Mascota {
  constructor(r) {
    this.idMascota = bdCodigo(r.id_mascota);
    this.idPropietario = bdCodigo(r.id_propietario);
    this.nombre = bdTexto(r.nombre);
    this.especie = bdCodigo(r.especie);
  }
  esEspecieAdmitida() { return ['PERRO', 'GATO'].includes(this.especie); }
}
class ReglaCalendario {
  constructor(r) {
    this.especie = bdCodigo(r.especie);
    this.vacuna = bdCodigo(r.vacuna);
    this.etapaActual = bdCodigo(r.etapa_actual);
    this.intervaloDias = typeof r.intervalo_dias === 'number' || /^\d+$/.test(bdTexto(r.intervalo_dias))
      ? Number(r.intervalo_dias) : NaN;
    this.etapaSiguiente = bdCodigo(r.etapa_siguiente);
  }
  clave() { return bdClave(this.especie, this.vacuna, this.etapaActual); }
  coincide(especie, vacuna, etapa) { return this.clave() === bdClave(especie, vacuna, etapa); }
}
class Vacunacion {
  constructor(r) {
    this.fila = r.fila;
    this.idVacunacion = bdCodigo(r.id_vacunacion);
    this.idMascota = bdCodigo(r.id_mascota);
    this.vacuna = bdCodigo(r.vacuna);
    this.etapaAplicada = bdCodigo(r.etapa_aplicada);
    this.diaAplicacion = bdDiaCivil(r.fecha_aplicacion);
    this.diaProximo = null;
    this.etapaProxima = '';
    this.estado = '';
  }
  estaVencida(hoy) { return this.diaProximo !== null && this.diaProximo < hoy; }
}

class Validador {
  validarPropietario(p) {
    if (!p.idPropietario || !p.nombre) return 'Falta identificador o nombre del propietario.';
    if (!p.tieneCorreoValido()) return 'Correo del propietario inválido.';
    return '';
  }
  validarMascota(m, propietarios) {
    if (!m.idMascota || !m.nombre) return 'Falta identificador o nombre de mascota.';
    if (!m.esEspecieAdmitida()) return 'Especie no admitida; debe ser PERRO o GATO.';
    if (!propietarios.has(m.idPropietario)) return 'Propietario inexistente o inválido.';
    return '';
  }
  validarRegla(r) {
    if (!['PERRO', 'GATO'].includes(r.especie) || !r.vacuna || !r.etapaActual || !r.etapaSiguiente) {
      return 'Regla incompleta o especie no admitida.';
    }
    if (!Number.isSafeInteger(r.intervaloDias) || r.intervaloDias <= 0) return 'Intervalo: se requiere un entero positivo.';
    return '';
  }
  validarVacunacion(v, mascotas, hoy) {
    if (!v.idVacunacion || !v.idMascota || !v.vacuna || !v.etapaAplicada) return 'Faltan campos obligatorios de vacunación.';
    if (!mascotas.has(v.idMascota)) return 'Mascota inexistente o inválida.';
    if (v.diaAplicacion === null) return 'Fecha de aplicación inválida.';
    if (v.diaAplicacion > hoy) return 'La aplicación no puede estar en el futuro.';
    return '';
  }
}

class MotorVacunacion {
  constructor(repositorio) {
    this.repositorio = repositorio;
    this.validador = new Validador();
  }
  seleccionarRegla(reglas, especie, vacuna, etapa) {
    return reglas.get(bdClave(especie, vacuna, etapa));
  }
  calcularFechaProxima(v, regla) {
    const dia = v.diaAplicacion + regla.intervaloDias;
    // Evita fechas que excedan el rango de cuatro dígitos y de Date.
    const maximo = Date.parse('9999-12-31T00:00:00Z') / BD_DIA_MS;
    if (!Number.isSafeInteger(dia) || dia > maximo) throw new Error('Fecha próxima fuera del rango admitido.');
    return dia;
  }
  identificarVencidas(ciclos) { return ciclos.filter(c => c.estado === 'VENCIDA'); }

  // Construye índices sin elegir arbitrariamente un registro duplicado.
  indexar(nombre, Constructor, obtenerClave, validar, errores) {
    const entradas = this.repositorio.leerRegistros(nombre).map(r => ({ fila: r.fila, objeto: new Constructor(r) }));
    const conteo = new Map();
    for (const e of entradas) {
      const k = obtenerClave(e.objeto);
      conteo.set(k, (conteo.get(k) || 0) + 1);
    }
    const indice = new Map();
    for (const e of entradas) {
      const k = obtenerClave(e.objeto);
      const motivo = (k && conteo.get(k) > 1) ? 'Clave duplicada; no se seleccionó ningún duplicado.' : validar(e.objeto);
      if (motivo) errores.push({ origen: nombre, id: k || 'FILA_' + e.fila, motivo: 'Fila ' + e.fila + ': ' + motivo });
      else indice.set(k, e.objeto);
    }
    return indice;
  }

  procesar(fechaActual = new Date()) {
    const hoy = bdDiaCivil(fechaActual);
    if (hoy === null) throw new Error('Fecha de referencia inválida.');
    const errores = [];
    const propietarios = this.indexar('Propietarios', Propietario, p => p.idPropietario,
      p => this.validador.validarPropietario(p), errores);
    const mascotas = this.indexar('Mascotas', Mascota, m => m.idMascota,
      m => this.validador.validarMascota(m, propietarios), errores);
    const reglas = this.indexar('Calendarios', ReglaCalendario, r => r.clave(),
      r => this.validador.validarRegla(r), errores);
    const filas = this.repositorio.leerRegistros('Vacunaciones').map(r => new Vacunacion(r));
    const resultados = new Map(filas.map(v => [v.fila, { fila: v.fila, fechaProxima: '', etapaProxima: '', estado: '' }]));
    const grupos = new Map();
    const ids = new Map();
    for (const v of filas) ids.set(v.idVacunacion, (ids.get(v.idVacunacion) || 0) + 1);
    const errorVacuna = (v, motivo) => errores.push({ origen: 'Vacunaciones', id: v.idVacunacion || 'FILA_' + v.fila, motivo: 'Fila ' + v.fila + ': ' + motivo });
    for (const v of filas) {
      const motivo = v.idVacunacion && ids.get(v.idVacunacion) > 1
        ? 'Identificador de vacunación duplicado.' : this.validador.validarVacunacion(v, mascotas, hoy);
      if (motivo) { errorVacuna(v, motivo); continue; }
      const mascota = mascotas.get(v.idMascota);
      const regla = this.seleccionarRegla(reglas, mascota.especie, v.vacuna, v.etapaAplicada);
      if (!regla) { errorVacuna(v, 'No existe una regla de calendario válida para especie, vacuna y etapa.'); continue; }
      try {
        v.diaProximo = this.calcularFechaProxima(v, regla);
        v.etapaProxima = regla.etapaSiguiente;
      } catch (e) { errorVacuna(v, e.message); continue; }
      const k = bdClave(v.idMascota, v.vacuna);
      if (!grupos.has(k)) grupos.set(k, []);
      grupos.get(k).push(v);
    }

    const ciclos = [];
    for (const grupo of grupos.values()) {
      grupo.sort((a, b) => a.diaAplicacion - b.diaAplicacion);
      // Si el último día tiene dos aplicaciones, no es posible elegir el ciclo activo.
      const ultimo = grupo[grupo.length - 1];
      if (grupo.filter(v => v.diaAplicacion === ultimo.diaAplicacion).length > 1) {
        for (const v of grupo) errorVacuna(v, 'Ciclo ambiguo: varias aplicaciones válidas en la fecha más reciente.');
        continue;
      }
      for (const v of grupo) {
        v.estado = v === ultimo ? (v.estaVencida(hoy) ? 'VENCIDA' : 'PENDIENTE') : 'COMPLETADA';
        resultados.set(v.fila, { fila: v.fila, fechaProxima: bdFechaHoja(v.diaProximo), etapaProxima: v.etapaProxima, estado: v.estado });
      }
      ciclos.push({ vacunacion: ultimo, mascota: mascotas.get(ultimo.idMascota),
        propietario: propietarios.get(mascotas.get(ultimo.idMascota).idPropietario),
        estado: ultimo.estado, diasRestantes: ultimo.diaProximo - hoy });
    }
    const salidas = [...resultados.values()];
    this.repositorio.guardarResultados(salidas);
    const erroresNuevos = this.repositorio.registrarErrores(errores);
    return { hoy, ciclos, vencidas: this.identificarVencidas(ciclos), errores, erroresNuevos,
      total: filas.length, pendientes: salidas.filter(r => r.estado === 'PENDIENTE').length,
      completadas: salidas.filter(r => r.estado === 'COMPLETADA').length,
      invalidas: salidas.filter(r => !r.estado).length };
  }
}

// Punto de entrada temporal. El coordinador definitivo reutilizará el motor bajo un único bloqueo.
function procesarVacunaciones() {
  const bloqueo = LockService.getScriptLock();
  if (!bloqueo.tryLock(10000)) { console.log('BlueDawg: otra ejecución está en curso.'); return; }
  try {
    const resultado = new MotorVacunacion(new RepositorioDatos()).procesar();
    SpreadsheetApp.flush();
    console.log('Vacunaciones leídas: ' + resultado.total);
    console.log('Pendientes: ' + resultado.pendientes);
    console.log('Vencidas: ' + resultado.vencidas.length);
    console.log('Completadas: ' + resultado.completadas);
    console.log('Inválidas o ambiguas: ' + resultado.invalidas);
    console.log('Errores detectados: ' + resultado.errores.length + '; nuevos: ' + resultado.erroresNuevos);
    for (const c of resultado.ciclos) console.log(c.vacunacion.idVacunacion + ' | ' + c.estado + ' | días restantes: ' + c.diasRestantes);
    console.log('BlueDawg: procesamiento terminado. No se enviaron correos.');
  } finally { bloqueo.releaseLock(); }
}
