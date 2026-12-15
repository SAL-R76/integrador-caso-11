// BlueDawg - Módulo 02: datos ficticios para pruebas, sin enviar correos.
function fechaPrueba(desplazamiento) {
  const hoy = Utilities.formatDate(new Date(), BD_ZONA, 'yyyy-MM-dd');
  const [anio, mes, dia] = hoy.split('-').map(Number);
  const fechaUTC = new Date(Date.UTC(anio, mes - 1, dia + desplazamiento));
  const fechaISO = Utilities.formatDate(fechaUTC, 'UTC', 'yyyy-MM-dd');
  return Utilities.parseDate(fechaISO + ' 12:00', BD_ZONA, 'yyyy-MM-dd HH:mm');
}

function cargarDatosPrueba() {
  const repositorio = new RepositorioDatos();
  const datos = {
    Propietarios: [
      ['P001', 'Propietario de prueba 1', 'propietario1@example.com'],
      ['P002', 'Propietario de prueba 2', 'propietario2@example.com'],
      ['P003', 'Propietario de prueba 3', 'propietario3@example.com']
    ],
    Mascotas: [
      ['M001', 'P001', 'Max', 'PERRO'],
      ['M002', 'P001', 'Luna', 'GATO'],
      ['M003', 'P002', 'Rocky', 'PERRO'],
      ['M004', 'P002', 'Milo', 'GATO'],
      ['M005', 'P003', 'Bruno', 'PERRO']
    ],
    Calendarios: [
      ['PERRO', 'VACUNA_DEMO', 'DOSIS_1', 30, 'DOSIS_2'],
      ['GATO', 'VACUNA_DEMO', 'DOSIS_1', 21, 'DOSIS_2']
    ],
    Vacunaciones: [
      ['V001', 'M001', 'VACUNA_DEMO', 'DOSIS_1', fechaPrueba(-23), '', '', ''],
      ['V002', 'M002', 'VACUNA_DEMO', 'DOSIS_1', fechaPrueba(-18), '', '', ''],
      ['V003', 'M003', 'VACUNA_DEMO', 'DOSIS_1', fechaPrueba(-33), '', '', ''],
      ['V004', 'M004', 'VACUNA_DEMO', 'DOSIS_1', fechaPrueba(-21), '', '', ''],
      ['V005', 'M005', 'VACUNA_DEMO', 'DOSIS_1', fechaPrueba(-10), '', '', '']
    ]
  };

  // Solo cargar en una base de prueba sin registros; comprobar todas las hojas primero.
  for (const nombre of Object.keys(BD_ESQUEMA)) {
    const hoja = repositorio.libro.getSheetByName(nombre);
    if (!hoja) throw new Error('Ejecuta primero inicializarBaseDatos.');
    repositorio.verificarEncabezados(nombre, hoja);
    if (hoja.getLastRow() > 1) {
      console.log('Carga cancelada: ya existen registros en ' + nombre + '. No se modificaron los datos.');
      return;
    }
  }

  for (const [nombre, filas] of Object.entries(datos)) {
    repositorio.libro.getSheetByName(nombre)
      .getRange(2, 1, filas.length, filas[0].length).setValues(filas);
    console.log(nombre + ': ' + filas.length + ' registros de prueba.');
  }
  SpreadsheetApp.flush();
  console.log('BlueDawg: datos ficticios cargados. No se enviaron correos.');
}
