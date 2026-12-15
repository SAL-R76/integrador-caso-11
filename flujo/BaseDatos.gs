// BlueDawg - Módulo 01: estructura de almacenamiento.
const BD_ZONA = 'America/Mexico_City';
const BD_ESQUEMA = {
  Propietarios: ['id_propietario', 'nombre', 'correo'],
  Mascotas: ['id_mascota', 'id_propietario', 'nombre', 'especie'],
  Calendarios: ['especie', 'vacuna', 'etapa_actual', 'intervalo_dias', 'etapa_siguiente'],
  Vacunaciones: ['id_vacunacion', 'id_mascota', 'vacuna', 'etapa_aplicada', 'fecha_aplicacion', 'fecha_proxima', 'etapa_proxima', 'estado'],
  Citas: ['id_cita', 'id_vacunacion', 'correo_propietario', 'fecha_cita', 'estado'],
  Notificaciones: ['id_vacunacion', 'tipo', 'fecha_envio', 'estado'],
  Reportes: ['periodo', 'fecha_generacion', 'total_vencidas', 'detalle', 'estado'],
  Errores: ['fecha', 'origen', 'id_registro', 'motivo']
};

class RepositorioDatos {
  constructor() {
    this.libro = SpreadsheetApp.getActiveSpreadsheet();
    if (!this.libro) throw new Error('Abre el proyecto vinculado a la hoja de BlueDawg.');
  }

  verificarEncabezados(nombre, hoja) {
    const columnas = BD_ESQUEMA[nombre];
    const valores = hoja.getRange(1, 1, 1, columnas.length).getValues()[0];
    if (hoja.getLastColumn() > columnas.length || columnas.some((c, i) => valores[i] !== c)) {
      throw new Error('Encabezados incompatibles en ' + nombre + '. No se sobrescribieron los datos.');
    }
  }

  inicializar() {
    // Revisar primero las hojas existentes, sin borrar ni sobrescribir datos.
    for (const nombre of Object.keys(BD_ESQUEMA)) {
      const hoja = this.libro.getSheetByName(nombre);
      if (hoja && hoja.getLastRow() > 0) this.verificarEncabezados(nombre, hoja);
    }
    this.libro.setSpreadsheetTimeZone(BD_ZONA);

    for (const [nombre, columnas] of Object.entries(BD_ESQUEMA)) {
      const hoja = this.libro.getSheetByName(nombre) || this.libro.insertSheet(nombre);
      const encabezado = hoja.getRange(1, 1, 1, columnas.length);
      if (hoja.getLastRow() === 0) encabezado.setValues([columnas]);
      encabezado.setBackground('#174A7E').setFontColor('#FFFFFF').setFontWeight('bold');
      hoja.setFrozenRows(1);
      hoja.setColumnWidths(1, columnas.length, 155);
      columnas.forEach((columna, i) => {
        if (columna.startsWith('fecha')) {
          const formato = ['fecha_aplicacion', 'fecha_proxima', 'fecha_cita'].includes(columna)
            ? 'yyyy-mm-dd' : 'yyyy-mm-dd hh:mm:ss';
          hoja.getRange(2, i + 1, hoja.getMaxRows() - 1, 1).setNumberFormat(formato);
        }
      });
      console.log('Hoja preparada: ' + nombre);
    }
    SpreadsheetApp.flush();
  }
}

function inicializarBaseDatos() {
  const repositorio = new RepositorioDatos();
  repositorio.inicializar();
  console.log('BlueDawg: 8 hojas preparadas correctamente.');
}
