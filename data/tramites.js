/*
 * data/tramites.js — Contenido regulatorio del asistente, separado de la interfaz para que sea fácil de revisar.
 *
 *   DOCUMENTOS  catálogo de documentos con lo que el INVIMA revisa en cada uno
 *   TRAMITES    qué documentos pide cada trámite y en qué numeral de la lista oficial aparecen
 *   LECCIONES   errores que el INVIMA ha objetado en autos y resoluciones reales, escritos como regla
 *               general (sin expedientes, empresas, productos ni personas)
 *   NOTAS       criterio práctico del gestor (no son requisitos del INVIMA; se pueden apagar)
 *
 * Fuentes (todas públicas):
 *   - Listas de chequeo del INVIMA por trámite (archivos 01–10 de "requisitos por trámite")
 *   - Formulario Único ASS-RSA-FM007 v17 y su tabla de documentos anexos
 *   - Decreto 4725 de 2005
 * No se citan requisitos de memoria: si un dato no está en estas fuentes, no está aquí.
 */

/* ---------- Catálogo de documentos ---------- */
const DOCUMENTOS = {
  /* Comunes a los trámites (tabla de anexos del Formulario Único ASS-RSA-FM007) */
  formulario: {
    titulo: "Formulario debidamente diligenciado en medio digital",
    texto: "Formulario Único ASS-RSA-FM007 en Excel copiable (con el listado de referencias, si aplica). Debe estar avalado por el director técnico y firmado por el representante legal o el apoderado. Si el formulario tiene anexos, se incluyen de la misma forma.",
    norma: "Decreto 4725, art. 18 lit. a",
    alFinal: true,
  },
  poder: {
    titulo: "Poder (si aplica)",
    texto: "Si la solicitud la presenta un apoderado: poder especial (nombre del poderdante, nombre del abogado titulado y trámites para los que está facultado) o poder general (escritura pública o certificado de existencia donde figure el apoderado). Si se otorga en el extranjero debe estar consularizado y legalizado, o apostillado si el país está en la Convención de La Haya.",
    norma: "Decreto 4725, art. 19 lit. b",
    alFinal: true,
    si: (c) => c.apoderado,
  },
  pago: {
    titulo: "Comprobante de pago",
    texto: "Debe corresponder al concepto del trámite por la tarifa legal vigente. Consulte el código en el Manual Tarifario del INVIMA del año en curso (cambia cada año).",
    norma: "Formulario ASS-RSA-FM007",
    alFinal: true,
  },
  existencia: {
    titulo: "Existencia y representación legal",
    texto: "Empresas nacionales: se valida en el RUES (Decreto 019 de 2012). Empresas extranjeras: documento expedido por una autoridad competente del país de origen; NO se acepta un documento emitido por el mismo titular o fabricante.",
    norma: "Decreto 4725, art. 29 lit. c",
  },
  ccaa: {
    titulo: "CCAA, BPM o Certificado de Condiciones Técnico-Sanitarias",
    texto: "Importados: el concepto del producto debe estar aprobado en el Certificado de Capacidad de Almacenamiento y Acondicionamiento (CCAA); si el producto es una línea nueva no amparada, se aporta el radicado de notificación al Grupo Técnico de la Dirección de Dispositivos Médicos. Fabricados en Colombia: la línea debe estar aprobada en BPM de dispositivos médicos y/o en el Certificado de Condiciones Técnico-Sanitarias. En el formulario se indica fecha y número de radicado del certificado.",
    norma: "Formulario ASS-RSA-FM007",
  },

  /* Registro sanitario nuevo y renovación (listas de chequeo 01–03) */
  cvl: {
    titulo: "Certificado de venta libre (CVL)",
    texto: "Emitido por la autoridad sanitaria del país de origen o de un país de referencia (Canadá, Japón, Australia, Unión Europea o Estados Unidos). Debe indicar el fabricante y el nombre del dispositivo con las referencias que se desean amparar. Si no declara vigencia, vale un (1) año desde su expedición. Consularizado y legalizado, o apostillado (Convención de La Haya), y con traducción oficial.",
    norma: "Decreto 4725, arts. 29 lit. b y 44",
  },
  autorizacion: {
    titulo: "Autorización del fabricante",
    texto: "Indica el nombre del importador con su domicilio y los roles y actividades que desempeñará en el registro; firmada y autorizada por el titular del registro sanitario o permiso de comercialización.",
    norma: "Decreto 4725, art. 29 lit. d",
  },
  descripcion: {
    titulo: "Descripción del equipo biomédico",
    texto: "Únicamente: indicaciones, contraindicaciones, advertencias, componentes principales, accesorios, relación con el paciente y descripción del funcionamiento, todo en español. Puede aportarse el manual, catálogo o instructivo de uso donde se evidencie esa información.",
    norma: "Decreto 4725, art. 18 lit. c",
  },
  estudios: {
    titulo: "Estudios técnicos y comprobaciones analíticas",
    texto: "Resumen de los documentos de verificación y validación del diseño (informe de pruebas durante la fabricación) y certificado de análisis del producto terminado con especificaciones y valores o rangos de aceptación; el diseño debe cumplir las normas y reglamentos técnicos vigentes específicos.",
  },
  conformidad: {
    titulo: "Declaración de conformidad emitida por el fabricante",
    texto: "Relaciona el cumplimiento de las normas internacionales de referencia y evidencia el nombre del equipo y sus modelos o referencias. Puede usarse como medio aclaratorio, pero no reemplaza el CVL.",
  },
  esterilizacion: {
    titulo: "Método de esterilización",
    texto: "Para accesorios o dispositivos estériles de fábrica: método, norma de referencia y estudios realizados. Si se esteriliza con óxido de etileno, los estudios de residuos post-esterilización.",
    si: (c) => c.esteril,
  },
  desecho: {
    titulo: "Método de desecho o disposición final",
    texto: "Emitido por el fabricante o, en su defecto, la descripción del importador autorizado junto con el manual donde se especifique el método de desecho o disposición final.",
  },
  vidaUtil: {
    titulo: "Vida útil (cuando aplique)",
    texto: "Declaración del fabricante que certifique la vida útil. No estériles que declaran vida útil: estudios de estabilidad (resumen del método y procedimiento, verificación, validación y resultado). Estériles de fábrica: estudios de estabilidad que validen la vida útil atribuida. Si el producto no declara vida útil, no se requiere declaración.",
    si: (c) => c.esteril || c.vidaUtil,
  },
  etiquetas: {
    titulo: "Artes originales de las etiquetas (e insertos, si aplica)",
    texto: "Etiquetas del fabricante con, como mínimo: nombre del producto o modelo/referencia, nombre y domicilio del fabricante y símbolos de seguridad reconocidos internacionalmente. Sticker del importador con: nombre del producto, modelo y/o referencia, nombre y dirección del importador y número de Registro Sanitario (I y IIa) o de Permiso de Comercialización (IIb y III).",
    norma: "Decreto 4725, arts. 53–55 y 57",
  },
  declManuales: {
    titulo: "Declaración del importador: manuales en castellano",
    texto: "Declaración en la que se afirma que posee manuales de operación y mantenimiento en castellano y que los entrega al usuario. Según el texto oficial aplica a equipos de riesgo I y IIa.",
  },
  infoCientifica: {
    titulo: "Información científica que respalde la seguridad",
    texto: "Pruebas eléctricas y de compatibilidad electromagnética (por ejemplo IEC 60601-1 e IEC 60601-1-2) según la norma vigente para el equipo. Evaluación biológica (citotoxicidad, sensibilización, irritación, entre otras) solo para los accesorios en contacto directo con el paciente, con el resumen de los estudios; para tecnologías suficientemente demostradas puede usarse evidencia publicada en revistas indexadas.",
    norma: "Decreto 4725, art. 18 lit. j",
  },
  riesgos: {
    titulo: "Análisis de riesgos emitido por el fabricante",
    texto: "Riesgos detectados en diseño y manufactura, con causas, severidad, ocurrencia, detectabilidad y las medidas de mitigación de cada uno.",
  },
  normas: {
    titulo: "Lista de normas empleadas",
    texto: "Relación de las normas técnicas aplicadas al diseño y fabricación del equipo.",
    alFinal: true,
  },
  historial: {
    titulo: "Historial comercial",
    texto: "Expedido por el fabricante: algunos países donde se vende el equipo y las alertas sanitarias relacionadas con él (productos importados).",
  },
  clinicos: {
    titulo: "Estudios clínicos",
    texto: "Estudios realizados en pacientes que demuestren seguridad y efectividad (clase IIb y III). Pueden presentarse estudios publicados de tecnologías similares o equivalentes.",
    norma: "Decreto 4725, art. 18 lit. k",
  },
  calidad: {
    titulo: "Certificado de calidad de entidad competente",
    texto: "Certificado o constancia de cumplimiento del equipo con estándares de calidad internacionales (marca y modelo), expedido por una entidad nacional o internacional, o constancia del sistema de calidad del fabricante (por ejemplo ISO 13485, ISO 9001), para equipos de tecnología controlada IIb y III.",
  },
  declIps: {
    titulo: "Declaración: IPS donde se instalará el equipo",
    texto: "Nombre y ubicación de la IPS donde se instalará el equipo, o el compromiso de informarla cuando se ubique, para equipos de tecnología controlada IIb y III.",
  },
  declTecControlada: {
    titulo: "Declaración del fabricante o su representante (tecnología controlada IIb y III)",
    texto: "Debe declarar: que el equipo no está en experimentación; sus indicaciones y usos; que puede suministrar insumos, partes, repuestos y mantenimiento durante mínimo cinco (5) años o la vida útil si es menor; que dará capacitación a operadores e ingenieros o técnicos de mantenimiento; y que entregará los manuales de operación, instalación y mantenimiento en el idioma de origen y en castellano.",
  },

  /* Modificaciones (listas 04, 08, 09 y 10) */
  justificativo: {
    titulo: "Documento justificativo",
    texto: "Carta o documento que justifique la adición de referencias y explique las diferencias con las ya registradas, demostrando que mantienen la misma indicación de uso y principio de funcionamiento.",
  },
  cvlReferencias: {
    titulo: "CVL con las referencias a adicionar",
    texto: "Para importados, el CVL debe evidenciar las nuevas referencias, el nombre del dispositivo y el nombre y domicilio del fabricante aprobado en el registro. Expedido por la entidad competente; si no declara vigencia, vale un (1) año; consularizado y legalizado o apostillado; con traducción oficial.",
    norma: "Decreto 4725, arts. 29 y 44",
  },
  conformidadReferencias: {
    titulo: "Declaración de conformidad (referencias a adicionar)",
    texto: "Dispositivos médicos: si el CVL solo declara familias, la declaración del fabricante debe indicar que bajo esas familias están las referencias a adicionar, y deben coincidir con las del formulario. Equipos biomédicos: declaración con las normas internacionales de referencia, el nombre del equipo y los modelos o referencias a adicionar.",
  },
  catalogos: {
    titulo: "Catálogos",
    texto: "Deben contener las referencias o modelos a adicionar, con la misma indicación de uso y aplicación que las autorizadas en el registro.",
  },
  estudiosReferencias: {
    titulo: "Estudios técnicos de las referencias a adicionar",
    texto: "Certificado de análisis del producto terminado con especificaciones y rangos de aceptación, o resumen de la verificación y validación del diseño, para las referencias o modelos a adicionar.",
  },
  etiquetaReferencias: {
    titulo: "Etiqueta original e inserto de las nuevas referencias",
    texto: "Etiquetas del fabricante con el nombre del producto, las referencias o modelos y el nombre y domicilio del fabricante aprobado en el registro.",
  },
  existenciaExtranjera: {
    titulo: "Existencia y representación legal (fabricante)",
    texto: "Empresas extranjeras: documento expedido por una autoridad competente del país de origen; NO se acepta un documento emitido por el mismo titular o fabricante.",
  },
  sistemaCalidad: {
    titulo: "Certificación del sistema de gestión de calidad, BPM o equivalente",
    texto: "Certificado de calidad (por ejemplo ISO 13485, ISO 9001) expedido por una autoridad competente del país de origen; NO se acepta un documento emitido por el mismo titular o fabricante.",
  },
  certFabricante: {
    titulo: "Certificación del fabricante",
    texto: "Indica el nombre del producto objeto de la modificación, precisa que mantiene sus características tal como está autorizado y no se modifica, y está rotulada y firmada por el fabricante.",
  },
  cvlFabricante: {
    titulo: "CVL con el nuevo fabricante",
    texto: "Expedido por la entidad competente; indica el fabricante a adicionar y el nombre del dispositivo con las referencias autorizadas en el registro. Si no declara vigencia, vale un (1) año; consularizado y legalizado o apostillado; con traducción oficial.",
    norma: "Decreto 4725, arts. 29 y 44",
  },
  etiquetaFabricante: {
    titulo: "Etiqueta del fabricante",
    texto: "Tal como proviene del país de origen, con nombre y domicilio del fabricante y el nombre del producto con sus referencias o modelos como están autorizados en el registro.",
  },
  relacionComercial: {
    titulo: "Documento que demuestre la relación comercial entre fabricantes",
    texto: "Uno de estos: contrato de maquila firmado por el fabricante aprobado y el nuevo (producto, obligaciones y objeto); certificado de la casa matriz que demuestre que son filiales o subsidiarias; o un CVL donde figuren el fabricante legal y la planta a adicionar.",
  },
  existenciaAmbos: {
    titulo: "Existencia y representación legal (titular y nuevo importador)",
    texto: "Se anexa la del titular del registro y la del nuevo importador. Empresas extranjeras: documento de autoridad competente del país de origen, no emitido por el mismo titular o fabricante.",
  },
  ccaaImportador: {
    titulo: "CCAA del nuevo importador",
    texto: "Certificado de Capacidad de Almacenamiento y Acondicionamiento del nuevo importador.",
  },
  autorizacionTitular: {
    titulo: "Autorización del titular del registro",
    texto: "Carta del titular del registro sanitario que autoriza la inclusión del nuevo importador y acondicionador.",
  },
  cesion: {
    titulo: "Documento de cesión",
    texto: "Manifiesta, en un solo documento firmado por cedente y cesionario o en dos documentos separados, la intención de transferir la titularidad y su aceptación. Solo el titular puede ceder. Identifica el objeto con número de registro, número de expediente, nombre del producto y marca, si aplica. Firmado por los representantes legales de cedente y cesionario.",
  },
  autorizacionCesionario: {
    titulo: "Autorización del fabricante o su autorizado",
    texto: "Documento del fabricante o su autorizado que establezca la relación entre el cesionario y el fabricante responsable.",
  },
};

/* ---------- Trámites ----------
 * docs: [idDocumento, numeral en la lista oficial] · comunes: documentos de la tabla de anexos del formulario
 */
const COMUNES_RS = (c) => ["formulario", c.apoderado && "poder", "pago", "existencia", "ccaa"].filter(Boolean);
const COMUNES_MOD = (c) => ["formulario", c.apoderado && "poder", "pago"].filter(Boolean);

const TRAMITES = [
  { id: "rs-I-imp", grupo: "rs", riesgo: "I", modalidad: "importar", archivo: "01_Riesgo_I_importar_y_vender",
    homologacion: "Si el equipo proviene de un país de referencia, el Decreto 3275 de 2009 homologa para equipos biomédicos de tecnología no controlada (riesgo I y IIa) los numerales 9, 11 y 12 de la tabla de anexos de la hoja (EB) del formulario (no aplica a modificaciones).",
    docs: [["cvl", 1], ["autorizacion", 2], ["descripcion", 3], ["estudios", 4], ["conformidad", 5], ["esterilizacion", 6], ["desecho", 7], ["vidaUtil", 8], ["etiquetas", 9], ["declManuales", 10], ["normas", 11], ["historial", 12]] },
  { id: "rs-I-fab", grupo: "rs", riesgo: "I", modalidad: "fabricar", archivo: "01.1_Riesgo_I_fabricar_y_vender",
    docs: [["descripcion", 1], ["estudios", 2], ["conformidad", 3], ["esterilizacion", 4], ["desecho", 5], ["vidaUtil", 6], ["etiquetas", 7], ["declManuales", 8], ["normas", 9]] },
  { id: "rs-IIa-imp", grupo: "rs", riesgo: "IIa", modalidad: "importar", archivo: "02_Riesgo_IIa_importar_y_vender",
    homologacion: "Si el equipo proviene de un país de referencia, el Decreto 3275 de 2009 homologa para equipos biomédicos de tecnología no controlada (riesgo I y IIa) los numerales 9, 11 y 12 de la tabla de anexos de la hoja (EB) del formulario (no aplica a modificaciones).",
    docs: [["cvl", 1], ["autorizacion", 2], ["descripcion", 3], ["estudios", 4], ["conformidad", 5], ["esterilizacion", 6], ["desecho", 7], ["vidaUtil", 8], ["etiquetas", 9], ["declManuales", 10], ["infoCientifica", 11], ["riesgos", 12], ["normas", 13], ["historial", 14]] },
  { id: "rs-IIa-fab", grupo: "rs", riesgo: "IIa", modalidad: "fabricar", archivo: "02.1_Riesgo_IIa_fabricar_y_vender",
    aviso: "El encabezado de este archivo oficial dice \"RIESGO IIB y III\", pero su contenido corresponde a IIa (no trae los requisitos exclusivos de IIb y III). Verifíquelo contra la fuente oficial del INVIMA.",
    docs: [["descripcion", 1], ["estudios", 2], ["conformidad", 3], ["esterilizacion", 4], ["desecho", 5], ["vidaUtil", 6], ["etiquetas", 7], ["declManuales", 8], ["infoCientifica", 9], ["riesgos", 10], ["normas", 11]] },
  { id: "rs-IIb-imp", grupo: "rs", riesgo: "IIb", modalidad: "importar", archivo: "03_Riesgo_IIb_y_III_importar_y_vender",
    docs: [["cvl", 1], ["autorizacion", 2], ["descripcion", 3], ["estudios", 4], ["conformidad", 5], ["esterilizacion", 6], ["desecho", 7], ["vidaUtil", 8], ["etiquetas", 9], ["declManuales", 10], ["infoCientifica", 11], ["riesgos", 12], ["normas", 13], ["historial", 14], ["clinicos", 15], ["calidad", 16], ["declIps", 17], ["declTecControlada", 18]] },
  { id: "rs-IIb-fab", grupo: "rs", riesgo: "IIb", modalidad: "fabricar", archivo: "03.1_Riesgo_IIb_y_III_fabricar_y_vender",
    docs: [["descripcion", 1], ["estudios", 2], ["conformidad", 3], ["esterilizacion", 4], ["desecho", 5], ["vidaUtil", 6], ["etiquetas", 7], ["declManuales", 8], ["infoCientifica", 9], ["riesgos", 10], ["normas", 11], ["clinicos", 12], ["calidad", 13], ["declIps", 14], ["declTecControlada", 15]] },

  { id: "mod-referencias", grupo: "mod", nombre: "Adición de referencias (Y1)", archivo: "04_Adicion_de_referencias",
    docs: [["justificativo", 1], ["cvlReferencias", 2], ["conformidadReferencias", 3], ["catalogos", 4], ["estudiosReferencias", 5], ["etiquetaReferencias", 6]] },
  { id: "mod-fabricante", grupo: "mod", nombre: "Adición de fabricante (H)", archivo: "08_Adicion_de_fabricante",
    docs: [["existenciaExtranjera", 1], ["sistemaCalidad", 2], ["certFabricante", 3], ["cvlFabricante", 4], ["etiquetaFabricante", 5], ["relacionComercial", 6]] },
  { id: "mod-importador", grupo: "mod", nombre: "Adición de importador", archivo: "09_Adicion_de_importador",
    docs: [["existenciaAmbos", 1], ["ccaaImportador", 2], ["autorizacionTitular", 3]] },
  { id: "mod-titular", grupo: "mod", nombre: "Cambio de titular", archivo: "10_Cambio_de_titular",
    docs: [["cesion", 1], ["autorizacionCesionario", 2], ["existenciaExtranjera", 3]] },
];

/* ---------- Dispositivo médico (no equipo) ----------
 * Fuente: tabla "Documentos anexos a la solicitud de registro sanitario automático y previos o renovación de
 * dispositivos médicos riesgo I, IIa, IIb y III" de la hoja (DM) del Formulario ASS-RSA-FM007 v17.
 * Aquí los documentos comunes (formulario, poder, pago, CCAA…) están numerados dentro de la misma tabla.
 * base: documento equivalente de equipo biomédico (para compartir las alertas).
 */
Object.assign(DOCUMENTOS, {
  ccaaDm: { base: "ccaa",
    titulo: "CCAA, BPM de dispositivos médicos y/o Certificado de Condiciones Técnico-Sanitarias",
    texto: "Se indica la fecha y el número de radicado del certificado. Importados: el concepto debe estar aprobado en el CCAA; si el producto es una línea nueva no amparada, se aporta el radicado de notificación al Grupo Técnico de la Dirección de Dispositivos Médicos. Fabricados: la línea debe estar aprobada en BPM y/o en el Certificado de Condiciones Técnico-Sanitarias. Importación para uso propio (el dispositivo no sale del dominio de la institución; solo para dispositivos que no son de un solo uso): certificación de que será para uso propio y no se comercializará.",
    norma: "Decreto 4725, art. 18 lit. b" },
  descripcionDm: { base: "descripcion",
    titulo: "Descripción del dispositivo médico",
    texto: "Indicaciones, contraindicaciones, advertencias, componentes principales, accesorios y relación con el paciente, todo en español. La presentación comercial es el número de unidades o contenido por empaque como se comercializa el producto. Si hay muestra gratis o muestra sin valor comercial, indique a qué presentación corresponde y aporte su etiquetado, que no puede cubrir información de fábrica.",
    norma: "Decreto 4725, art. 18 lit. c" },
  estudiosDm: { base: "estudios",
    titulo: "Estudios técnicos y comprobaciones analíticas",
    texto: "A) Resumen de los documentos de verificación y validación del diseño (informe de pruebas durante la fabricación). B) Certificado de análisis del producto terminado con especificaciones y valores o rangos de aceptación. El diseño debe cumplir las normas y reglamentos técnicos vigentes específicos.",
    norma: "Decreto 4725, art. 18 lit. d" },
  conformidadDm: { base: "conformidad",
    titulo: "Declaración de conformidad emitida por el fabricante",
    texto: "Con la razón social y el domicilio del fabricante, el nombre del producto, las referencias, códigos o modelos y las normas empleadas en el diseño y la fabricación. Sirve como medio aclaratorio, pero no reemplaza el CVL expedido por la autoridad competente (ver Circular 5000-001-22, numeral 7).",
    norma: "Decreto 4725, art. 18 lit. i" },
  esterilizacionDm: { base: "esterilizacion", si: (c) => c.esteril,
    titulo: "Método de esterilización",
    texto: "Métodos empleados con su procedimiento, norma de referencia, estudios, resultados y conclusiones. Con óxido de etileno, el estudio de trazas o residuos (EO y ECH). El método debe coincidir con el inserto y las etiquetas de fábrica. Si el dispositivo no viene estéril pero requiere esterilidad para usarse, carta aclaratoria del fabricante y el método a aplicar en el IFU y la etiqueta.",
    norma: "Decreto 4725, art. 18 lit. e" },
  desechoDm: { base: "desecho",
    titulo: "Método de desecho o disposición final",
    texto: "Documento del fabricante que describa el método de desecho o disposición final, junto con el inserto donde se especifique.",
    norma: "Decreto 4725, art. 18 lit. f" },
  vidaUtilDm: { base: "vidaUtil",
    titulo: "Vida útil",
    texto: "Estériles o no estériles que declaran vida útil: estudios de estabilidad (por esterilidad, envejecimiento natural, envejecimiento acelerado o almacenamiento) con resumen del método y procedimiento, verificación, validación y resultado o conclusión. Si el dispositivo no aplica declarar vida útil, carta aclaratoria del fabricante.",
    norma: "Decreto 4725, art. 18 lit. d" },
  etiquetasDm: { base: "etiquetas",
    titulo: "Artes originales de las etiquetas e insertos",
    texto: "A) Etiquetas originales del fabricante con, como mínimo, nombre del producto o referencia, nombre y domicilio del fabricante y símbolos de seguridad internacionales. B) Sticker del importador con nombre del producto, modelo y/o referencia, nombre y dirección del importador y número de registro sanitario. C) Inserto (IFU) en castellano con información para un uso seguro (indicación, presentación comercial, precauciones, advertencias, disposición final, limpieza, desinfección, esterilización, almacenamiento, entre otros). Si hay muestra gratis, debe reflejarse en el etiquetado.",
    norma: "Decreto 4725, art. 18 lit. g" },
  infoCientificaDm: { base: "infoCientifica",
    titulo: "Información científica que respalde la seguridad (IIa, IIb y III)",
    texto: "Evaluación biológica según el dispositivo (citotoxicidad, toxicidad sistémica, pirogenicidad, sensibilización, irritación o reactividad intracutánea, genotoxicidad, alergenicidad, hemocompatibilidad y carcinogenicidad) para lo que esté en contacto directo con el paciente, con el resumen de los estudios; para tecnologías suficientemente demostradas, evidencia indexada o publicada sobre el material específico. Dispositivos activos: pruebas eléctricas y de compatibilidad electromagnética (por ejemplo normas IEC).",
    norma: "Decreto 4725, art. 18 lit. j" },
  riesgosDm: { base: "riesgos",
    titulo: "Análisis de riesgos emitido por el fabricante (IIa, IIb y III)",
    texto: "Riesgos detectados en diseño y manufactura, causas, severidad, ocurrencia, detectabilidad y medidas de mitigación de cada uno (evaluación y control del riesgo). Ejemplo: norma ISO 14971.",
    norma: "Decreto 4725, art. 18 lit. j" },
  normasDm: { base: "normas", alFinal: true,
    titulo: "Lista de normas empleadas",
    texto: "Normas de referencia internacional aplicadas total o parcialmente.",
    norma: "Decreto 4725, art. 18 lit. j" },
  historialDm: { base: "historial",
    titulo: "Historial comercial (productos importados)",
    texto: "Expedido por el fabricante: países donde se vende el dispositivo, indicando si ha presentado o no alertas sanitarias relacionadas con él.",
    norma: "Decreto 4725, art. 29 lit. a" },
  clinicosDm: { base: "clinicos",
    titulo: "Estudios clínicos (IIb y III)",
    texto: "Realizados en pacientes para demostrar seguridad y efectividad. Se pueden entregar estudios clínicos publicados de tecnologías similares o equivalentes.",
    norma: "Decreto 4725, art. 18 lit. k" },
  tarjetaImplante: { si: (c) => c.implantable,
    titulo: "Tarjeta de implante (IIb y III implantables)",
    texto: "Arte con nombre y modelo del dispositivo, número de lote, número de serie, dirección del fabricante, institución donde se realizó el implante, fecha e identificación del paciente. Aplica a implantables (más de 30 días en el cuerpo, art. 2 del Decreto 4725) de riesgo IIb y III.",
    norma: "Decreto 4725, art. 40" },
});

/* Numerales de la tabla de la hoja (DM) · imp: solo productos importados */
const DM_ITEMS = [
  [1, "formulario"], [2, "poder"], [3, "pago"], [4, "cvl", "imp"], [5, "autorizacion", "imp"], [6, "existencia"], [7, "ccaaDm"],
  [8, "descripcionDm"], [9, "estudiosDm"], [10, "conformidadDm"], [11, "esterilizacionDm"], [12, "desechoDm"], [13, "vidaUtilDm"],
  [14, "etiquetasDm"], [15, "infoCientificaDm"], [16, "riesgosDm"], [17, "normasDm"], [18, "historialDm", "imp"], [19, "clinicosDm"], [20, "tarjetaImplante"],
];
/* "Riesgo I: requisitos del 1 al 14 y el 17, 18 · Riesgo IIa: del 1 al 18 · Riesgo IIb y III: todos" */
const DM_NUMERALES = {
  I: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 17, 18],
  IIa: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18],
  IIb: DM_ITEMS.map(([n]) => n),
};
const DM_OTROS = [
  "Si el nombre del producto no coincide con el del CVL o la declaración de conformidad, se acepta una declaración del fabricante que aclare el nombre del dispositivo.",
  "Presentación comercial: la que establece el fabricante en la etiqueta, construida con las listas desplegables del formulario. Para amparar muestra gratis, marque la presentación y adjunte el rótulo con esa observación.",
  "Los estudios y documentos técnicos pueden venir en idioma original con su resumen en castellano (Decreto 4725, art. 49).",
  "Advertencias, contraindicaciones y precauciones: la información más relevante que el fabricante considere, acorde a la ficha técnica y los insertos.",
  "Documentos expedidos en el extranjero con información oficial: Decreto 4725, art. 44, y art. 251 del Código General del Proceso.",
  "Esterilización: indique si el producto es estéril y el método del fabricante; si no es estéril, el fabricante debe indicar que no aplica vida útil.",
  "El INVIMA puede pedir información adicional de seguridad con justificación técnica (Decreto 4725, art. 18 lit. i).",
];
for (const r of ["I", "IIa", "IIb"]) for (const modalidad of ["importar", "fabricar"]) {
  const docs = DM_ITEMS.filter(([n, , imp]) => DM_NUMERALES[r].includes(n) && !(imp && modalidad === "fabricar")).map(([n, id]) => [id, n]);
  TRAMITES.push({
    id: `dm-${r}-${modalidad === "importar" ? "imp" : "fab"}`, grupo: "rs", producto: "dm", riesgo: r, modalidad, numerados: true,
    archivo: "Formulario ASS-RSA-FM007 v17, hoja (DM), tabla de documentos anexos",
    homologacion: modalidad === "importar" ? (r === "IIb"
      ? "Si el producto proviene de un país de referencia, el Decreto 3275 de 2009 homologa los numerales 9, 11, 12 y 19 para riesgo IIb (no aplica a modificaciones)."
      : "Si el producto proviene de un país de referencia, el Decreto 3275 de 2009 homologa los numerales 9, 11 y 12 para riesgo I y IIa (no aplica a modificaciones).") : null,
    otros: DM_OTROS,
    docs,
  });
}

/* Códigos de tarifa vistos en el Formulario ASS-RSA-FM007 v17 (verificar cada año en el Manual Tarifario) */
const TARIFAS = [
  { tipo: "Registro de dispositivo médico, riesgo I y IIa", codigo: "3003", excepcion: "90091" },
  { tipo: "Registro de dispositivo médico, riesgo IIb y III", codigo: "3004", excepcion: "90092" },
  { tipo: "Registro de equipo biomédico, riesgo I y IIa", codigo: "3003", excepcion: "90091" },
  { tipo: "Registro de equipo biomédico de tecnología controlada, IIb y III", codigo: "3005", excepcion: "—" },
  { tipo: "Modificación legal", codigo: "4001-36", excepcion: "90116" },
  { tipo: "Modificación técnica", codigo: "4001-37", excepcion: "90117" },
  { tipo: "Modificación técnico-legal", codigo: "4001-38", excepcion: "90118" },
];

/* ---------- Lecciones de requerimientos del INVIMA ----------
 * docs: documentos a los que se adjunta la alerta · si: condición opcional sobre la configuración
 */
const LECCIONES = [
  { id: "trazabilidad", docs: ["cvl", "cvlReferencias", "cvlFabricante", "conformidad", "formulario"],
    texto: "Formulario, CVL, etiquetas e información técnica deben ser trazables y concordantes entre sí. Cada referencia o código va en el formulario con su descripción, tal como aparece en el CVL; si el fabricante identifica referencias individuales (por tamaño, diámetro, longitud…), no se pueden declarar agrupadas por modelo o familia." ,
    fuente: "Circular Externa 5000-0001-22, citada por el INVIMA en un requerimiento" },
  { id: "conformidadNoReemplaza", docs: ["conformidad", "conformidadReferencias", "cvl"],
    texto: "La declaración de conformidad del fabricante sirve para aclarar códigos o familias, pero no reemplaza ni sustituye el CVL expedido por la autoridad sanitaria." ,
    fuente: "Circular Externa 5000-0001-22" },
  { id: "traduccionCvl", docs: ["cvl", "cvlReferencias", "cvlFabricante"],
    texto: "La traducción oficial del CVL debe dejar ver las referencias o modelos y sus descripciones." },
  { id: "nombreGenerico", docs: ["descripcion", "formulario", "conformidad"],
    texto: "El nombre del producto y el nombre genérico deben ser descriptivos de sus características. Por ejemplo, el material de osteosíntesis se nombra por zona anatómica (cráneo, maxilofacial, columna…), y la indicación de uso debe corresponder a esa zona.",
    fuente: "Comisión Revisora, citada por el INVIMA en un requerimiento" },
  { id: "vidaUtilMixta", docs: ["vidaUtil", "formulario"], si: (c) => c.esteril,
    texto: "Si hay referencias estériles y no estériles, el formulario debe diferenciarlas: vida útil declarada para las estériles y \"N/A\" para las que no la declaran.",
    fuente: "Decreto 4725, art. 18 lit. a num. 5" },
  { id: "estabilidadCompleta", docs: ["vidaUtil"],
    texto: "No basta con un resumen: los estudios de estabilidad deben mostrar el método, el procedimiento aplicado, la verificación, la validación y las conclusiones que respaldan la vida útil declarada.",
    fuente: "Decreto 4725, arts. 18 lit. d y 49" },
  { id: "etiquetasOriginales", docs: ["etiquetas", "etiquetaReferencias", "etiquetaFabricante"],
    texto: "Las etiquetas de fábrica se aportan en arte original o brochure oficial, no en fotografías. No pueden tener campos con \"XXXX\" ni datos vacíos (referencia, descripción, material, cantidad). Incluya el empaque secundario y ejemplos de cada modelo declarado.",
    fuente: "Decreto 4725, arts. 53 a 55" },
  { id: "stickerPermiso", docs: ["etiquetas"], si: (c) => c.permiso,
    texto: "En equipos de tecnología controlada (IIb y III) el trámite es un Permiso de Comercialización: el sticker del importador no debe decir \"Registro Sanitario No.\". Solo puede quedar sin diligenciar el número del permiso, que aún no existe.",
    fuente: "Decreto 4725, arts. 55 y 57" },
  { id: "stickerContenido", docs: ["etiquetas"],
    texto: "El sticker del importador lleva el nombre completo del producto (nombre del producto / nombre genérico) y todos sus campos diligenciados, por ejemplo la marca. El \"fabricado por\" va en la etiqueta de fábrica, no en el sticker. Se aporta el sticker del importador, no el del acondicionador.",
    fuente: "Decreto 4725, arts. 55 y 57" },
  { id: "biologica", docs: ["infoCientifica"], si: (c) => c.contacto,
    texto: "Para lo que tiene contacto directo con el paciente, el INVIMA pide el resumen en español de la evaluación biológica según ISO 10993 (citotoxicidad, sensibilización, irritación y, según el contacto, toxicidad subcrónica, hemocompatibilidad o genotoxicidad), en idioma original con su traducción.",
    fuente: "Decreto 4725, arts. 18 lit. j y 49" },
  { id: "clinicosRecientes", docs: ["clinicos"],
    texto: "Los estudios clínicos deben ser de máximo 10 años, publicados en revistas indexadas y con el mayor nivel de evidencia disponible (metaanálisis, ensayos controlados, estudios multicéntricos). Se aceptan tecnologías equivalentes si son comparables en composición, mecanismo, vía e indicaciones. Deben ser legibles, no pixelados.",
    fuente: "Decreto 4725, art. 18 lit. k" },
  { id: "tarjetaImplante", docs: ["tarjetaImplante", "descripcion", "etiquetas"], si: (c) => c.implantable,
    texto: "Para implantables se aporta la tarjeta de implante con, como mínimo: nombre y modelo, lote o serie, nombre y dirección del fabricante, institución y fecha de implantación e identificación del paciente. Una hoja de gastos de cirugía no la reemplaza.",
    fuente: "Decreto 4725, art. 40" },
  { id: "poderApostillado", docs: ["poder"], si: (c) => c.poderExterior,
    texto: "Si el poder especial se otorgó en el exterior, aporte la apostilla (o la consularización y legalización).",
    fuente: "Decreto 4725, art. 19 lit. b" },
  { id: "firmaDirector", docs: ["formulario"],
    texto: "El formulario debe indicar el nombre y llevar la firma del director técnico del establecimiento importador, quien avala la información. Los formularios institucionales no se pueden editar. No subsanar esto dentro del plazo ha llevado a la negación del trámite.",
    fuente: "Decreto 4725, art. 18 lit. a; Resolución 4002 de 2007" },
  { id: "historialModelos", docs: ["historial"],
    texto: "El historial comercial debe nombrar exactamente los modelos del trámite, escritos igual que en el formulario.", },
];

/* Plazos que el INVIMA indica en sus actos */
const PLAZOS = [
  "Auto de requerimiento: 90 días hábiles para responder; si no, hay desistimiento tácito. No procede prórroga ni recurso.",
  "Resolución que niega: solo procede recurso de reposición, dentro de los 10 días siguientes a la notificación.",
];

/* ---------- Notas prácticas del gestor (no son requisitos del INVIMA) ---------- */
const NOTAS = [
  { id: "finales", docs: ["formulario", "poder", "pago", "normas"], texto: "Estos documentos se preparan al final del proceso; no los marque como faltantes durante la revisión del dossier." },
  { id: "traducciones", docs: ["cvl", "cvlReferencias", "cvlFabricante"], texto: "Las traducciones se generan al final de la revisión. La única que requiere firma de traductor oficial en cada página es la del CVL." },
  { id: "cvlCopia", docs: ["cvl", "cvlReferencias", "cvlFabricante"], texto: "El CVL no puede indicar que es una copia." },
  { id: "certLegal", docs: ["existencia"], texto: "La certificación legal del fabricante no se exige si el importador cuenta con cámara de comercio." },
  { id: "alcanceCcaa", docs: ["ccaa", "ccaaImportador"], texto: "Verifique la vigencia del CCAA y que su alcance cubra el tipo de producto del trámite (dispositivo médico, equipo biomédico, tecnología controlada…)." },
  { id: "desechoCarta", docs: ["desecho"], texto: "La disposición final es válida si el importador la declara en una carta firmada." },
  { id: "stickerGestor", docs: ["etiquetas"], texto: "El sticker del importador lo elabora el gestor; no se le pide al cliente." },
  { id: "simbologia", docs: ["etiquetas", "etiquetaFabricante", "etiquetaReferencias"], texto: "Las etiquetas de fábrica deben usar simbología internacional (ISO 15223-1)." },
  { id: "comoFigura", docs: ["formulario"], si: (c) => c.grupo === "mod", texto: "En modificaciones es válido escribir \"COMO ACTUALMENTE FIGURA EN EL REGISTRO\" en la columna \"Actualmente figura en el registro\"." },
  { id: "foliado", docs: ["formulario"], texto: "Revise que los archivos estén bien numerados (foliados) y que ninguno mezcle partes de otro requisito." },
];
