/*
 * data/modelos.js — Modelos de referencia para descargar en Word (.docx) y completar.
 *
 * Se redactaron a partir de los requisitos del Formulario ASS-RSA-FM007 v17 y del orden real de cartas de
 * dossiers radicados, sin copiar datos de ninguna empresa. Los campos que vienen del formulario de la
 * herramienta se llenan solos; lo que falta queda resaltado en amarillo como [[campo]].
 *
 * Ningún modelo inventa resultados de estudios técnicos, de estabilidad o de vida útil: esos datos los
 * declara el fabricante con su respaldo.
 *
 * Bloques: { p, b, align, size, i } párrafo · { table, head } tabla · { br } salto de página · { gap } espacio
 */

const INVIMA_DEST = [
  { p: "Señores" },
  { p: "INSTITUTO NACIONAL DE VIGILANCIA DE MEDICAMENTOS Y ALIMENTOS – INVIMA", b: true },
  { p: "Dirección de Dispositivos Médicos y otras Tecnologías" },
  { p: "Bogotá D.C." },
];

/* Encabezado, asunto, cuerpo y firma de una carta */
function carta(d, { asunto, cuerpo, firma, idioma, lugar }) {
  const out = [
    { p: `${lugar || d.ciudad}, ${d.fecha}`, align: "left" },
    { gap: true },
    ...INVIMA_DEST,
    { gap: true },
    { p: `Asunto: ${asunto}`, b: true },
    { gap: true },
    ...cuerpo.map((c) => (typeof c === "string" ? { p: c, align: "both" } : c)),
    { gap: true },
    { p: "Atentamente," },
    { gap: true }, { gap: true },
    { p: "______________________________" },
    { p: firma.nombre, b: true },
    { p: firma.cargo },
    { p: firma.empresa },
  ];
  if (firma.id) out.push({ p: firma.id });
  if (idioma) out.push({ gap: true }, { p: idioma, i: true, size: 9 });
  return out;
}

const NOTA_IDIOMA = "Si el fabricante emite el documento en otro idioma, aporte el original y su traducción al castellano.";
const firmaFab = (d) => ({ nombre: "[[Nombre de quien firma]]", cargo: "[[Cargo]]", empresa: d.fabricante });
const firmaImp = (d) => ({ nombre: d.representante, cargo: "Representante legal", empresa: d.importador, id: `C.C. ${d.ccRepresentante}` });
const firmaTit = (d) => ({ nombre: d.representante, cargo: "Representante legal", empresa: d.titular, id: `C.C. ${d.ccRepresentante}` });
const productoLinea = (d) => [
  { p: `Nombre del producto: ${d.nombreCompleto}` },
  { p: `Modelo(s) / referencia(s): ${d.refsTexto}` },
];

const MODELOS = {
  autorizacionFabricante: {
    titulo: "Autorización del fabricante", emite: "Fabricante",
    nota: "Debe indicar el importador con su domicilio, sus roles en el registro y estar firmada por el titular (Decreto 4725, art. 29 lit. d).",
    build: (d) => carta(d, {
      lugar: "[[Ciudad, país]]",
      asunto: "AUTORIZACIÓN DEL FABRICANTE",
      cuerpo: [...productoLinea(d), { gap: true },
        `Nosotros, ${d.fabricante}, con domicilio en ${d.fabricanteDir}, autorizamos a la empresa ${d.importador}, identificada con NIT ${d.importadorNit} y domiciliada en ${d.importadorDir}, a ser ${d.roles} del ${d.tipoRegistro} en Colombia de los productos arriba indicados, fabricados por nuestra empresa.`,
        `En el ${d.tipoRegistro}, ${d.importador} desempeñará las siguientes actividades: [[importar, almacenar, acondicionar y comercializar]], conforme a la normatividad sanitaria vigente.`],
      firma: firmaFab(d), idioma: NOTA_IDIOMA,
    }),
  },
  limpiezaDesinfeccion: {
    titulo: "Carta de limpieza y desinfección (producto no estéril)", emite: "Fabricante", si: (c) => !c.esteril,
    nota: "Va en el numeral de método de esterilización cuando el producto y sus accesorios no se suministran estériles.",
    build: (d) => carta(d, {
      lugar: "[[Ciudad, país]]",
      asunto: "LIMPIEZA Y DESINFECCIÓN – PRODUCTO NO ESTÉRIL",
      cuerpo: [...productoLinea(d), { gap: true },
        `Nosotros, ${d.fabricante}, con domicilio en ${d.fabricanteDir}, certificamos que el producto ${d.nombreCompleto} y sus accesorios se suministran no estériles y no requieren esterilización.`,
        "Para su uso solo se debe seguir el protocolo de limpieza y desinfección indicado en el manual de usuario."],
      firma: firmaFab(d), idioma: NOTA_IDIOMA,
    }),
  },
  esterilizacionUsuario: {
    titulo: "Carta aclaratoria: no viene estéril y requiere esterilización", emite: "Fabricante",
    si: (c) => !c.esteril && c.producto === "dm",
    nota: "Para dispositivos que no vienen estériles de fábrica pero requieren esterilidad para usarse. El método debe figurar también en el IFU y en la etiqueta.",
    build: (d) => carta(d, {
      lugar: "[[Ciudad, país]]",
      asunto: "CARTA ACLARATORIA – MÉTODO DE ESTERILIZACIÓN",
      cuerpo: [...productoLinea(d), { gap: true },
        `Nosotros, ${d.fabricante}, con domicilio en ${d.fabricanteDir}, aclaramos que el producto ${d.nombreCompleto} no se suministra estéril de fábrica y requiere esterilización antes de su uso.`,
        "El método de esterilización a aplicar es [[método y parámetros]], según la norma [[norma de referencia]], tal como se indica en las instrucciones de uso (IFU) y en la etiqueta del producto."],
      firma: firmaFab(d), idioma: NOTA_IDIOMA,
    }),
  },
  disposicionFinal: {
    titulo: "Carta de disposición final", emite: "Importador / titular",
    nota: "La descripción del importador es válida junto con el manual donde se especifique el método (Decreto 4725, art. 18 lit. f).",
    build: (d) => carta(d, {
      asunto: "Documento requisito para registro sanitario (disposición final)",
      cuerpo: [
        "En cumplimiento del artículo 18, literal f, del Decreto 4725 de 2005, que establece como requisito el \"método de desecho o disposición final del producto, cuando aplique\", informamos lo siguiente:",
        `El método de desecho o disposición final del producto ${d.nombreCompleto}, modelo(s) ${d.refsTexto}, importado por ${d.importador}, se realizará [[por medio de un contrato con una empresa gestora autorizada / según el método descrito en el manual del fabricante]], en concordancia con la normatividad técnica y sanitaria vigente en Colombia.`,
        "El manual del fabricante, donde se especifica el método de desecho o disposición final, se adjunta en el dossier."],
      firma: firmaImp(d),
    }),
  },
  vidaUtil: {
    titulo: "Carta de vida útil", emite: "Fabricante", si: (c) => c.vidaUtil || c.esteril,
    nota: "El valor lo declara el fabricante. Si el producto no es estéril y declara vida útil, adjunte además los estudios de estabilidad.",
    build: (d) => carta(d, {
      lugar: "[[Ciudad, país]]",
      asunto: "DECLARACIÓN DE VIDA ÚTIL",
      cuerpo: [...productoLinea(d), { gap: true },
        `Nosotros, ${d.fabricante}, con domicilio en ${d.fabricanteDir}, declaramos que el producto ${d.nombreCompleto} y sus modelos ${d.refsTexto} tienen una vida útil de ${d.vidaUtilValor}.`,
        "[[Si aplica: vida útil de componentes o accesorios (batería, pantalla, sensores) y condiciones de almacenamiento y mantenimiento que la garantizan.]]"],
      firma: firmaFab(d), idioma: NOTA_IDIOMA,
    }),
  },
  vidaUtilNoAplica: {
    titulo: "Carta aclaratoria: no aplica vida útil", emite: "Fabricante", si: (c) => !c.vidaUtil && !c.esteril && c.producto === "dm",
    nota: "Para dispositivos médicos que no declaran vida útil (por ejemplo, por no esterilidad).",
    build: (d) => carta(d, {
      lugar: "[[Ciudad, país]]",
      asunto: "CARTA ACLARATORIA – VIDA ÚTIL",
      cuerpo: [...productoLinea(d), { gap: true },
        `Nosotros, ${d.fabricante}, con domicilio en ${d.fabricanteDir}, aclaramos que para el producto ${d.nombreCompleto} no aplica declarar vida útil, debido a que [[el producto no es estéril / motivo técnico del fabricante]].`],
      firma: firmaFab(d), idioma: NOTA_IDIOMA,
    }),
  },
  declManuales: {
    titulo: "Declaración del importador: manuales en castellano", emite: "Importador",
    nota: "Decreto 4725, art. 18 lit. h.",
    build: (d) => carta(d, {
      asunto: "Declaración del importador – manuales en idioma castellano",
      cuerpo: [
        `${d.importador}, identificada con NIT ${d.importadorNit}, en cumplimiento del artículo 18, literal h, del Decreto 4725 de 2005, declara que posee los manuales de operación y mantenimiento en idioma castellano del equipo ${d.nombreCompleto}, modelo(s) ${d.refsTexto}, y que los entregará al usuario junto con el equipo.`],
      firma: firmaImp(d),
    }),
  },
  historial: {
    titulo: "Historial comercial", emite: "Fabricante",
    nota: "Nombre exactamente los modelos del trámite, escritos igual que en el formulario.",
    build: (d) => carta(d, {
      lugar: "[[Ciudad, país]]",
      asunto: "HISTORIAL COMERCIAL",
      cuerpo: [...productoLinea(d), { gap: true },
        `Nosotros, ${d.fabricante}, con domicilio en ${d.fabricanteDir}, certificamos que el producto ${d.nombreCompleto}, modelo(s) ${d.refsTexto}, se comercializa en los siguientes países:`,
        { table: [["País", "Desde (año)", "¿Alertas sanitarias?", "Detalle de la alerta"], ...Array.from({ length: 5 }, () => ["[[País]]", "[[Año]]", "[[Sí / No]]", "[[N/A]]"])], head: true, widths: [25, 18, 20, 37] },
        { gap: true },
        "[[A la fecha, el producto no ha presentado alertas sanitarias / relacione las alertas]]."],
      firma: firmaFab(d), idioma: NOTA_IDIOMA,
    }),
  },
  declIps: {
    titulo: "Declaración: IPS donde se instalará el equipo", emite: "Importador / titular",
    nota: "Equipos de tecnología controlada IIb y III (Decreto 4725, art. 24 lit. b). Deje solo la opción que aplique.",
    build: (d) => carta(d, {
      asunto: "Declaración del importador – institución donde se instalará el equipo",
      cuerpo: [
        `${d.importador}, identificada con NIT ${d.importadorNit}, en cumplimiento del artículo 24, literal b, del Decreto 4725 de 2005, en relación con el equipo ${d.nombreCompleto}, modelo(s) ${d.refsTexto}, declara:`,
        "Opción 1: el equipo se instalará en la Institución Prestadora de Servicios de Salud (IPS) [[nombre de la IPS]], ubicada en [[dirección y ciudad]].",
        "Opción 2: el equipo aún no se ha comercializado; nos comprometemos a informar al INVIMA el nombre y la ubicación de la IPS donde se instale, en el momento en que se ubique."],
      firma: firmaImp(d),
    }),
  },
  declTecControlada: {
    titulo: "Declaración del fabricante o representante (tecnología controlada)", emite: "Fabricante o su representante en Colombia",
    nota: "Equipos de tecnología controlada IIb y III (Decreto 4725, art. 24 lit. c).",
    build: (d) => carta(d, {
      asunto: "Declaración – equipo biomédico de tecnología controlada",
      cuerpo: [...productoLinea(d), { gap: true },
        `[[Nombre del fabricante o de su representante en Colombia]], en cumplimiento del artículo 24, literal c, del Decreto 4725 de 2005, declara respecto del equipo ${d.nombreCompleto}:`,
        "1. Que el equipo objeto de adquisición no se encuentra en experimentación.",
        `2. Que sus indicaciones y usos son: ${d.indicaciones}.`,
        "3. Que está en capacidad de suministrar los insumos, partes, repuestos y el servicio de mantenimiento durante cinco (5) años como mínimo, o durante la vida útil del equipo si es inferior.",
        "4. Que proporcionará al usuario los programas y mecanismos para la capacitación de los operadores y de los ingenieros o técnicos de mantenimiento.",
        "5. Que suministrará al usuario los manuales de operación, instalación y mantenimiento en el idioma de origen y en castellano."],
      firma: { nombre: "[[Nombre de quien firma]]", cargo: "[[Cargo]]", empresa: "[[Fabricante o representante en Colombia]]" },
      idioma: NOTA_IDIOMA,
    }),
  },
  usoPropio: {
    titulo: "Certificación de importación para uso propio", emite: "Institución importadora", si: (c) => c.usoPropio,
    nota: "Se entiende uso propio cuando el producto no sale del dominio de la institución. En una adición de importador, el INVIMA pide indicar \"(Solo para uso propio)\" en \"debe figurar en la resolución\".",
    build: (d) => carta(d, {
      asunto: "Certificación de importación para uso propio",
      cuerpo: [
        `${d.importador}, identificada con NIT ${d.importadorNit} y domiciliada en ${d.importadorDir}, certifica que el producto ${d.nombreCompleto}, modelo(s) ${d.refsTexto}, será importado para uso propio, dentro de sus instalaciones y en el desarrollo de sus actividades de prestación de servicios de salud, y que no será comercializado ni distribuido a terceros.`,
        "[[Si aplica: por la naturaleza de esta importación no se aporta CCAA; se adjunta el certificado de habilitación del prestador de servicios de salud.]]"],
      firma: firmaImp(d),
    }),
  },
  ccaaEnTramite: {
    titulo: "Carta aclaratoria: CCAA en actualización o recertificación", emite: "Importador",
    nota: "Úsela solo si el CCAA está en trámite. Adjunte el certificado anterior y el radicado o la respuesta del INVIMA.",
    build: (d) => carta(d, {
      asunto: "Aclaración sobre el anexo del CCAA",
      cuerpo: [
        `${d.importador}, identificada con NIT ${d.importadorNit}, informa que su Certificado de Capacidad de Almacenamiento y/o Acondicionamiento (CCAA) se encuentra en proceso de [[recertificación / actualización por cambio de representante legal o de director técnico]].`,
        `Por esta razón se anexa el certificado ${d.ccaaNumero} y el radicado de la solicitud [[número y fecha del radicado]], con el fin de no generar retrasos en el trámite. Las demás condiciones del certificado no se modifican.`],
      firma: firmaImp(d),
    }),
  },
  poderEspecial: {
    titulo: "Poder especial", emite: "Titular (poderdante)",
    nota: "Debe contener el nombre del poderdante, el nombre del abogado titulado y los trámites para los que está facultado (Decreto 4725, art. 19 lit. b). Si se otorga en el exterior, apostíllelo.",
    build: (d) => carta(d, {
      asunto: "PODER ESPECIAL",
      cuerpo: [
        `${d.titular}, identificada con NIT ${d.titularNit}, representada legalmente por ${d.representante}, identificado con cédula de ciudadanía ${d.ccRepresentante}, confiere poder especial, amplio y suficiente a [[nombre del apoderado]], identificado con cédula de ciudadanía [[número]], abogado titulado con tarjeta profesional [[número]], para que en su nombre adelante ante el INVIMA el trámite de ${d.tramiteNombre} del producto ${d.nombreCompleto}.`,
        "El apoderado queda facultado para radicar la solicitud, presentar y retirar documentos, dar respuesta a autos y requerimientos, interponer recursos y, en general, realizar todas las gestiones necesarias para el trámite."],
      firma: firmaTit(d),
    }).concat([{ gap: true }, { p: "Acepto:", b: true }, { gap: true }, { p: "______________________________" }, { p: "[[Nombre del apoderado]]" }, { p: "C.C. [[número]] · T.P. [[número]]" }]),
  },
  sticker: {
    titulo: "Sticker del importador", emite: "Gestor / importador",
    nota: "Sin \"Fabricado por\" (va en la etiqueta de fábrica). Solo se aporta el del importador, no el del acondicionador. Solo el número de registro o permiso puede quedar en blanco en un trámite nuevo.",
    build: (d) => [
      { p: "STICKER DEL IMPORTADOR", b: true, align: "center", size: 13 },
      { gap: true },
      ...d.refs.slice(0, 20).flatMap((r, i) => [
        { table: [
          [`${d.nombreCompleto}`],
          [`Marca: ${d.marca}`],
          [`Modelo / referencia: ${r}`],
          [`Importado por: ${d.importador}`],
          [`Dirección: ${d.importadorDir}`],
          [`${d.numLabel} ${d.numValor}`],
        ] },
        { gap: true },
      ]),
    ],
  },
  indiceFolios: {
    titulo: "Índice de folios (tabla de anexos)", emite: "Gestor",
    nota: "Se llena con los folios que registre en la lista de chequeo. Sirve para la columna SI / NO / FOLIO del formulario.",
    build: (d) => [
      { p: "ÍNDICE DE FOLIOS DEL DOSSIER", b: true, align: "center", size: 13 },
      { p: d.tramiteNombre, align: "center" },
      { p: `Producto: ${d.nombreCompleto}`, align: "center" },
      { gap: true },
      { table: [["No.", "Documento", "SI", "NO", "FOLIO"], ...d.items.map((it) => [it.n, it.titulo, it.si, it.no, it.folio])], head: true, widths: [8, 56, 8, 8, 20] },
    ],
  },
  cartaModificacion: {
    titulo: "Carta de solicitud y documento justificativo de la modificación", emite: "Titular",
    nota: "Describe cada modificación con su letra. Lo que escriba en \"Como debe figurar\" se transcribe en la resolución.",
    build: (d) => carta(d, {
      asunto: `Solicitud de modificación del ${d.tipoRegistro} ${d.numeroRegistro}`,
      cuerpo: [
        `${d.titular}, identificada con NIT ${d.titularNit}, en cabeza de su representante legal ${d.representante}, como titular del ${d.tipoRegistro} ${d.numeroRegistro} (expediente ${d.expediente}) del producto ${d.nombreCompleto}, fabricado por ${d.fabricante} (${d.fabricanteDir}), solicita la siguiente modificación:`,
        ...d.mods.map((m, i) => ({ p: `${i + 1}. ${m.nombre} (${m.letras}): [[justificación y descripción del cambio]].`, align: "both" })),
        { gap: true },
        { table: [["Letra", "Actualmente figura en el registro", "Como debe figurar en la resolución"], ...(d.modRows.length ? d.modRows.map((r) => [r.letra, r.actual, r.debe]) : [["[[Letra]]", "COMO ACTUALMENTE FIGURA EN EL REGISTRO", "[[Texto que debe quedar en la resolución]]"]])], head: true, widths: [12, 44, 44] },
        { gap: true },
        "Las demás condiciones del registro no se modifican."],
      firma: firmaTit(d),
    }),
  },
  autorizacionTitular: {
    titulo: "Autorización del titular (adición o cambio de importador)", emite: "Titular",
    nota: "Debe indicar el nuevo importador con su domicilio, sus roles y estar firmada por el titular.",
    build: (d) => carta(d, {
      asunto: `Autorización de adición de importador al ${d.tipoRegistro} ${d.numeroRegistro}`,
      cuerpo: [
        `${d.titular}, identificada con NIT ${d.titularNit}, como titular del ${d.tipoRegistro} ${d.numeroRegistro} del producto ${d.nombreCompleto}, autoriza la inclusión de [[nombre del nuevo importador]], identificada con NIT [[NIT]] y domiciliada en [[dirección y ciudad]], como importador [[y acondicionador]] del producto.`,
        "El nuevo importador desempeñará las siguientes actividades: [[importar, almacenar, acondicionar y comercializar / importar para uso propio]], conforme a la normatividad sanitaria vigente."],
      firma: firmaTit(d),
    }),
  },
  cesion: {
    titulo: "Documento de cesión de titularidad", emite: "Cedente y cesionario",
    nota: "Solo el titular puede ceder. Puede ser un documento conjunto (este modelo) o dos separados.",
    build: (d) => carta(d, {
      asunto: `Cesión de la titularidad del ${d.tipoRegistro} ${d.numeroRegistro}`,
      cuerpo: [
        `${d.titular}, identificada con NIT ${d.titularNit} (cedente), titular del ${d.tipoRegistro} ${d.numeroRegistro}, expediente ${d.expediente}, del producto ${d.nombreCompleto}, marca ${d.marca}, manifiesta su voluntad de ceder la titularidad de dicho registro a [[razón social del cesionario]], identificada con NIT [[NIT]] (cesionario).`,
        "Por su parte, el cesionario manifiesta que acepta la cesión de la titularidad del registro en los términos indicados."],
      firma: { nombre: d.representante, cargo: "Representante legal del cedente", empresa: d.titular, id: `C.C. ${d.ccRepresentante}` },
    }).concat([{ gap: true }, { gap: true }, { p: "______________________________" }, { p: "[[Nombre]]", b: true }, { p: "Representante legal del cesionario" }, { p: "[[Razón social del cesionario]]" }, { p: "C.C. [[número]]" }]),
  },
  certFabricante: {
    titulo: "Certificación del fabricante (producto sin cambios)", emite: "Fabricante",
    nota: "Para el cambio o la adición de fabricante: el producto mantiene sus características autorizadas.",
    build: (d) => carta(d, {
      lugar: "[[Ciudad, país]]",
      asunto: "CERTIFICACIÓN DEL FABRICANTE",
      cuerpo: [...productoLinea(d), { gap: true },
        `Nosotros, [[razón social y domicilio del fabricante]], certificamos que el producto ${d.nombreCompleto}, modelo(s) ${d.refsTexto}, objeto de la modificación del ${d.tipoRegistro} ${d.numeroRegistro}, mantiene sus características tal como se encuentra autorizado por la agencia sanitaria y no se modifica.`],
      firma: { nombre: "[[Nombre de quien firma]]", cargo: "[[Cargo]]", empresa: "[[Fabricante]]" }, idioma: NOTA_IDIOMA,
    }),
  },
  declCambioFabricante: {
    titulo: "Declaración del fabricante sobre el cambio de razón social o domicilio", emite: "Fabricante",
    nota: "Acompaña al CVL que refleja el nuevo nombre o dirección, cuando no hay documento de autoridad competente.",
    build: (d) => carta(d, {
      lugar: "[[Ciudad, país]]",
      asunto: "DECLARACIÓN DE CAMBIO DE [[RAZÓN SOCIAL / DOMICILIO]]",
      cuerpo: [
        `Nosotros, ${d.fabricante}, declaramos que nuestra [[razón social / dirección]] cambió de [[valor anterior]] a [[valor nuevo]], a partir del [[fecha]]. El producto ${d.nombreCompleto}, modelo(s) ${d.refsTexto}, mantiene sus características y no se modifica.`],
      firma: firmaFab(d), idioma: NOTA_IDIOMA,
    }),
  },
};
