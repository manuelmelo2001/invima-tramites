/*
 * data/tramites.js — Contenido regulatorio del asistente, separado de la interfaz para que sea fácil de revisar.
 *
 *   DOCUMENTOS      catálogo de documentos con lo que el INVIMA revisa en cada uno
 *   TRAMITES        registros (nuevo o renovación) con los numerales de la tabla de anexos del formulario
 *   MODIFICACIONES  todas las modificaciones automáticas de la hoja "MODIFICACIONES AUTOMATICAS"
 *   LECCIONES       errores que el INVIMA ha objetado en autos y resoluciones reales, escritos como regla
 *                   general (sin expedientes, empresas, productos ni personas)
 *   NOTAS           criterio práctico del gestor (no son requisitos del INVIMA; se pueden apagar)
 *
 * Campos de un documento:
 *   si(c)     condición para que aplique · alterno: texto que reemplaza al oficial cuando se cumple su si(c)
 *   base      documento equivalente para compartir alertas · modelos: plantillas descargables (data/modelos.js)
 *   alFinal   se completa al final del proceso · practica: viene de un dossier radicado, no del texto oficial
 *
 * Fuentes (todas públicas):
 *   - Formulario Único ASS-RSA-FM007 v17: tablas de documentos anexos de las hojas (EB), (DM) y
 *     MODIFICACIONES AUTOMATICAS, con sus notas
 *   - Listas de chequeo del INVIMA por trámite (01–10), como referencia cruzada
 *   - Decreto 4725 de 2005
 * No se citan requisitos de memoria: si un dato no está en estas fuentes, no está aquí.
 */

/* ---------- Catálogo de documentos ---------- */
const DOCUMENTOS = {
  /* Comunes */
  formulario: {
    titulo: "Formulario debidamente diligenciado en medio digital",
    texto: "Formulario Único ASS-RSA-FM007 en Excel copiable (con el listado de referencias, si aplica). Debe estar avalado por el director técnico y firmado por el representante legal o el apoderado. Si el formulario tiene anexos, se incluyen de la misma forma.",
    norma: "Decreto 4725, art. 18 lit. a",
    alFinal: true, modelos: ["indiceFolios"],
  },
  poder: {
    titulo: "Poder (si aplica)",
    texto: "Si la solicitud la presenta un apoderado: poder especial (nombre del poderdante, nombre del abogado titulado y trámites para los que está facultado) o poder general (escritura pública o certificado de existencia donde figure el apoderado). Si se otorga en el extranjero debe estar consularizado y legalizado, o apostillado si el país está en la Convención de La Haya (arts. 74 y 251 del Código General del Proceso).",
    norma: "Decreto 4725, art. 19 lit. b",
    alFinal: true, si: (c) => c.apoderado, modelos: ["poderEspecial"],
  },
  pago: {
    titulo: "Comprobante de pago",
    texto: "Debe corresponder al concepto del trámite por la tarifa legal vigente. Consulte el valor en el Manual Tarifario del INVIMA del año en curso.",
    norma: "Formulario ASS-RSA-FM007",
    alFinal: true,
  },
  existencia: {
    titulo: "Existencia y representación legal",
    texto: "Empresas nacionales: se valida en el RUES (Decreto 019 de 2012). Empresas extranjeras: prueba de constitución, existencia y representación legal del titular (si es extranjero) y del fabricante, expedida por el organismo competente del país de origen; NO se acepta un documento emitido por el mismo titular o fabricante. Fabricantes nacionales: contrato de fabricación, cuando aplique.",
    norma: "Decreto 4725, art. 29 lit. c",
  },
  ccaa: {
    titulo: "CCAA, BPM y/o Certificado de Condiciones Técnico-Sanitarias",
    texto: "Indique en el formulario la fecha y el número de radicado del certificado. A) Importación para uso propio (el producto no sale del dominio de la institución): certificación de que será para uso propio y no se comercializará. B) Importados: el concepto debe estar aprobado en el Certificado de Capacidad de Almacenamiento y Acondicionamiento (CCAA); si es una línea nueva no amparada, aporte el radicado de notificación al Grupo Técnico de la Dirección de Dispositivos Médicos. C) Fabricados: la línea debe estar aprobada en BPM y/o en el Certificado de Condiciones Técnico-Sanitarias.",
    norma: "Decreto 4725, art. 18 lit. b",
    modelos: ["usoPropio", "ccaaEnTramite"],
  },
  cvl: {
    titulo: "Certificado de venta libre (CVL)",
    texto: "1) Emitido por la autoridad sanitaria del país de origen o de un país de referencia (Canadá, Japón, Australia, Unión Europea o Estados Unidos). 2) Indica el fabricante y el nombre del dispositivo con las referencias que se desean amparar. 3) Si no declara vigencia, vale un (1) año desde su expedición. 4) Consularizado y legalizado, o apostillado (Convención de La Haya). 5) Con traducción oficial. Ver la Circular 5000-001-22, numeral 7.",
    norma: "Decreto 4725, arts. 29 lit. b y 44",
  },
  autorizacion: {
    titulo: "Autorización del fabricante",
    texto: "1) Indica el nombre del importador con su domicilio. 2) Indica los roles y actividades que desempeñará el importador en el registro. 3) Firmada y autorizada por el titular del registro sanitario o permiso de comercialización.",
    norma: "Decreto 4725, art. 29 lit. d",
    modelos: ["autorizacionFabricante"],
  },

  /* Equipo biomédico: hoja (EB) */
  descripcion: {
    titulo: "Descripción del equipo biomédico",
    texto: "Únicamente: indicaciones, contraindicaciones, advertencias, componentes principales, accesorios, relación con el paciente y descripción del funcionamiento, todo en español. Puede aportarse el manual, catálogo o instructivo de uso donde se evidencie esa información.",
    norma: "Decreto 4725, art. 18 lit. c",
  },
  estudios: {
    titulo: "Estudios técnicos y comprobaciones analíticas",
    texto: "A) Resumen de los documentos de verificación y validación del diseño (informe de pruebas durante la fabricación). B) Certificado de análisis del producto terminado con especificaciones y valores o rangos de aceptación. El diseño debe cumplir las normas y reglamentos técnicos vigentes específicos.",
    norma: "Decreto 4725, art. 18 lit. d",
  },
  conformidad: {
    titulo: "Declaración de conformidad emitida por el fabricante",
    texto: "Relaciona el cumplimiento de las normas internacionales de referencia empleadas en el diseño y la fabricación, con la razón social y el domicilio del fabricante, el nombre del equipo y sus modelos o referencias. Puede usarse como medio aclaratorio, pero no reemplaza el CVL (ver Circular 5000-001-22, numeral 7).",
    norma: "Decreto 4725, art. 18 lit. i",
  },
  esterilizacion: {
    titulo: "Método de esterilización",
    texto: "Para accesorios o dispositivos estériles de fábrica: método o métodos con su procedimiento, norma de referencia, estudios realizados, resultados y conclusiones. Con óxido de etileno, el estudio de trazas o residuos (EO y ECH).",
    norma: "Decreto 4725, art. 18 lit. e",
    alterno: { si: (c) => !c.esteril, practica: true,
      titulo: "Método de esterilización: carta de producto no estéril",
      texto: "Si el equipo y sus accesorios no vienen estériles, este numeral no queda vacío: se aporta una carta del fabricante que certifique que no requieren esterilización y que solo se sigue el protocolo de limpieza y desinfección indicado en el manual de usuario, en el idioma original y en castellano. Así se presentó, foliada en este numeral, en un dossier radicado." },
    modelos: ["limpiezaDesinfeccion"],
  },
  desecho: {
    titulo: "Método de desecho o disposición final",
    texto: "Descripción del método emitida por el fabricante o, en su defecto, la descripción del importador autorizado junto con el manual donde se especifique el método de desecho o disposición final del equipo.",
    norma: "Decreto 4725, art. 18 lit. f",
    modelos: ["disposicionFinal"],
  },
  vidaUtil: {
    titulo: "Vida útil (cuando aplique)",
    texto: "A) Declaración del fabricante que certifique la vida útil del equipo. No estériles que declaran vida útil: estudios de estabilidad (resumen del método y procedimiento, verificación, validación y resultado). Si el producto no declara vida útil, no se requiere declaración. B) Accesorios o dispositivos estériles de fábrica: estudios de estabilidad que validen la vida útil atribuida.",
    norma: "Decreto 4725, art. 18 lit. d",
    si: (c) => c.esteril || c.vidaUtil,
    modelos: ["vidaUtil"],
  },
  etiquetas: {
    titulo: "Artes originales de las etiquetas (e insertos, cuando aplique)",
    texto: "A) Etiquetas del fabricante con, como mínimo: nombre del producto o modelo/referencia, nombre y domicilio del fabricante y símbolos de seguridad reconocidos internacionalmente. B) Sticker del importador con nombre del producto, modelo y/o referencia, nombre y dirección del importador y número de Registro Sanitario (I y IIa) o de Permiso de Comercialización (IIb y III). C) Inserto de los accesorios del equipo (si aplica) en castellano, con las instrucciones de almacenamiento y uso seguro.",
    norma: "Decreto 4725, arts. 18 lit. g, 53–55 y 57",
    modelos: ["sticker"],
  },
  declManuales: {
    titulo: "Declaración del importador: manuales en castellano",
    texto: "Declaración en la que se afirma que posee los manuales de operación y mantenimiento en idioma castellano y que los entrega al usuario.",
    norma: "Decreto 4725, art. 18 lit. h",
    modelos: ["declManuales"],
  },
  infoCientifica: {
    titulo: "Información científica que respalde la seguridad (IIa, IIb y III)",
    texto: "Pruebas eléctricas y de compatibilidad electromagnética (por ejemplo IEC 60601-1 e IEC 60601-1-2) según la norma vigente para el equipo. Evaluación biológica (citotoxicidad, sensibilización, irritación, entre otras) solo para los accesorios en contacto directo con el paciente, con el resumen de los estudios; para tecnologías suficientemente demostradas puede usarse evidencia indexada o publicada en revistas reconocidas.",
    norma: "Decreto 4725, art. 18 lit. j",
  },
  riesgos: {
    titulo: "Análisis de riesgos emitido por el fabricante (IIa, IIb y III)",
    texto: "Riesgos detectados en diseño y manufactura, causas, severidad, ocurrencia, detectabilidad y medidas de mitigación de cada uno (evaluación y control del riesgo). Ejemplo: norma ISO 14971.",
    norma: "Decreto 4725, art. 18 lit. j",
  },
  normas: {
    titulo: "Lista de normas empleadas",
    texto: "Normas de referencia internacional aplicadas total o parcialmente.",
    norma: "Decreto 4725, art. 18 lit. j",
    alFinal: true,
  },
  historial: {
    titulo: "Historial comercial (productos importados)",
    texto: "Expedido por el fabricante: países donde se vende el producto, indicando si ha presentado o no alertas sanitarias relacionadas con él.",
    norma: "Decreto 4725, art. 29 lit. a",
    modelos: ["historial"],
  },
  clinicos: {
    titulo: "Estudios clínicos (IIb y III)",
    texto: "Realizados en pacientes para demostrar la seguridad y efectividad. Se pueden entregar estudios clínicos publicados de tecnologías similares o equivalentes.",
    norma: "Decreto 4725, art. 18 lit. k",
  },
  calidad: {
    titulo: "Certificado de calidad de entidad competente (IIb y III)",
    texto: "Certificado o constancia de cumplimiento del equipo con estándares de calidad internacionales (marca y modelo), expedido por una entidad nacional o internacional, o constancia del sistema de calidad del fabricante (por ejemplo ISO 13485, ISO 9001), para equipos de tecnología controlada IIb y III.",
    norma: "Decreto 4725, art. 24 lit. a",
  },
  declIps: {
    titulo: "Declaración del importador: IPS donde se instalará el equipo (IIb y III)",
    texto: "Nombre y ubicación de la IPS donde se instalará el equipo, o el compromiso de informarla cuando se ubique, para equipos de tecnología controlada IIb y III.",
    norma: "Decreto 4725, art. 24 lit. b",
    modelos: ["declIps"],
  },
  declTecControlada: {
    titulo: "Declaración del fabricante o de su representante en Colombia (IIb y III)",
    texto: "Debe declarar: que el equipo no está en experimentación; sus indicaciones y usos; que puede suministrar insumos, partes, repuestos y el servicio de mantenimiento durante mínimo cinco (5) años o la vida útil si es menor; que dará al usuario programas de capacitación para operadores e ingenieros o técnicos de mantenimiento; y que entregará los manuales de operación, instalación y mantenimiento en el idioma de origen y en castellano.",
    norma: "Decreto 4725, art. 24 lit. c",
    modelos: ["declTecControlada"],
  },
};

/* Dispositivo médico (no equipo): hoja (DM). base = documento equivalente de equipo biomédico */
Object.assign(DOCUMENTOS, {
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
  esterilizacionDm: { base: "esterilizacion",
    titulo: "Método de esterilización",
    texto: "Métodos empleados con su procedimiento, norma de referencia, estudios, resultados y conclusiones. Con óxido de etileno, el estudio de trazas o residuos (EO y ECH). El método debe coincidir con el inserto y las etiquetas de fábrica.",
    norma: "Decreto 4725, art. 18 lit. e",
    alterno: { si: (c) => !c.esteril,
      titulo: "Método de esterilización: carta aclaratoria del fabricante (no viene estéril)",
      texto: "Cuando el dispositivo no viene estéril de fábrica y requiere esterilidad para usarlo, se aporta carta aclaratoria emitida por el fabricante y el método de esterilización a aplicar debe figurar en el IFU y en la etiqueta. Si no es estéril ni requiere esterilización, aporte la carta del fabricante que lo indique y remita al protocolo de limpieza y desinfección del IFU." },
    modelos: ["limpiezaDesinfeccion", "esterilizacionUsuario"] },
  desechoDm: { base: "desecho",
    titulo: "Método de desecho o disposición final",
    texto: "Documento del fabricante que describa el método de desecho o disposición final del dispositivo, junto con el inserto donde se especifique.",
    norma: "Decreto 4725, art. 18 lit. f",
    modelos: ["disposicionFinal"] },
  vidaUtilDm: { base: "vidaUtil",
    titulo: "Vida útil",
    texto: "Estériles o no estériles que declaran vida útil: estudios de estabilidad (por esterilidad, envejecimiento natural, envejecimiento acelerado o almacenamiento) con resumen del método y procedimiento, verificación, validación y resultado o conclusión final. Cuando no aplica declarar vida útil (por ejemplo, por no esterilidad), carta aclaratoria emitida por el fabricante.",
    norma: "Decreto 4725, art. 18 lit. d",
    modelos: ["vidaUtil", "vidaUtilNoAplica"] },
  etiquetasDm: { base: "etiquetas",
    titulo: "Artes originales de las etiquetas e insertos",
    texto: "A) Etiquetas originales del fabricante con, como mínimo, nombre del producto o referencia, nombre y domicilio del fabricante y símbolos de seguridad internacionales. B) Sticker del importador con nombre del producto, modelo y/o referencia, nombre y dirección del importador y número de registro sanitario. C) Inserto (IFU) en castellano con información para un uso seguro (indicación, presentación comercial, precauciones, advertencias, disposición final, limpieza, desinfección, esterilización, almacenamiento, entre otros). Si hay muestra gratis, debe reflejarse en el etiquetado.",
    norma: "Decreto 4725, art. 18 lit. g",
    modelos: ["sticker"] },
  infoCientificaDm: { base: "infoCientifica",
    titulo: "Información científica que respalde la seguridad (IIa, IIb y III)",
    texto: "Evaluación biológica según el dispositivo (citotoxicidad, toxicidad sistémica, pirogenicidad, sensibilización, irritación o reactividad intracutánea, genotoxicidad, alergenicidad, hemocompatibilidad y carcinogenicidad) para lo que esté en contacto directo con el paciente, con el resumen de los estudios; para tecnologías suficientemente demostradas, evidencia indexada o publicada sobre el material específico. Dispositivos activos: pruebas eléctricas y de compatibilidad electromagnética (por ejemplo normas IEC).",
    norma: "Decreto 4725, art. 18 lit. j" },
  riesgosDm: { base: "riesgos",
    titulo: "Análisis de riesgos emitido por el fabricante (IIa, IIb y III)",
    texto: "Riesgos detectados en diseño y manufactura, causas, severidad, ocurrencia, detectabilidad y medidas de mitigación de cada uno (evaluación y control del riesgo). Ejemplo: norma ISO 14971.",
    norma: "Decreto 4725, art. 18 lit. j" },
  tarjetaImplante: { si: (c) => c.implantable,
    titulo: "Tarjeta de implante (IIb y III implantables)",
    texto: "Arte con nombre y modelo del dispositivo, número de lote, número de serie, dirección del fabricante, institución donde se realizó el implante, fecha e identificación del paciente. Aplica a implantables (más de 30 días en el cuerpo, art. 2 del Decreto 4725) de riesgo IIb y III.",
    norma: "Decreto 4725, art. 40" },
});

/* ---------- Registros: tabla de documentos anexos del formulario ----------
 * [numeral, documento, "imp" si solo aplica a importados]
 */
const EB_ITEMS = [
  [1, "formulario"], [2, "poder"], [3, "pago"], [4, "cvl", "imp"], [5, "autorizacion", "imp"], [6, "existencia"], [7, "ccaa"],
  [8, "descripcion"], [9, "estudios"], [10, "conformidad"], [11, "esterilizacion"], [12, "desecho"], [13, "vidaUtil"],
  [14, "etiquetas"], [15, "declManuales"], [16, "infoCientifica"], [17, "riesgos"], [18, "normas"], [19, "historial", "imp"],
  [20, "clinicos"], [21, "calidad"], [22, "declIps"], [23, "declTecControlada"],
];
const DM_ITEMS = [
  [1, "formulario"], [2, "poder"], [3, "pago"], [4, "cvl", "imp"], [5, "autorizacion", "imp"], [6, "existencia"], [7, "ccaa"],
  [8, "descripcionDm"], [9, "estudiosDm"], [10, "conformidadDm"], [11, "esterilizacionDm"], [12, "desechoDm"], [13, "vidaUtilDm"],
  [14, "etiquetasDm"], [15, "infoCientificaDm"], [16, "riesgosDm"], [17, "normas"], [18, "historial", "imp"], [19, "clinicos"], [20, "tarjetaImplante"],
];
const rango = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/* "Otros elementos del trámite", punto 1, de cada hoja */
const NUMERALES = {
  eb: { I: [...rango(1, 15), 18, 19], IIa: rango(1, 19), IIb: rango(1, 23) },
  dm: { I: [...rango(1, 14), 17, 18], IIa: rango(1, 18), IIb: rango(1, 20) },
};
/* Numeral equivalente en las listas de chequeo 01–03 (equipo biomédico), solo como referencia cruzada */
const LISTAS_EB = {
  "I-imp": ["01_Riesgo_I_importar_y_vender", { cvl: 1, autorizacion: 2, descripcion: 3, estudios: 4, conformidad: 5, esterilizacion: 6, desecho: 7, vidaUtil: 8, etiquetas: 9, declManuales: 10, normas: 11, historial: 12 }],
  "I-fab": ["01.1_Riesgo_I_fabricar_y_vender", { descripcion: 1, estudios: 2, conformidad: 3, esterilizacion: 4, desecho: 5, vidaUtil: 6, etiquetas: 7, declManuales: 8, normas: 9 }],
  "IIa-imp": ["02_Riesgo_IIa_importar_y_vender", { cvl: 1, autorizacion: 2, descripcion: 3, estudios: 4, conformidad: 5, esterilizacion: 6, desecho: 7, vidaUtil: 8, etiquetas: 9, declManuales: 10, infoCientifica: 11, riesgos: 12, normas: 13, historial: 14 }],
  "IIa-fab": ["02.1_Riesgo_IIa_fabricar_y_vender", { descripcion: 1, estudios: 2, conformidad: 3, esterilizacion: 4, desecho: 5, vidaUtil: 6, etiquetas: 7, declManuales: 8, infoCientifica: 9, riesgos: 10, normas: 11 }],
  "IIb-imp": ["03_Riesgo_IIb_y_III_importar_y_vender", { cvl: 1, autorizacion: 2, descripcion: 3, estudios: 4, conformidad: 5, esterilizacion: 6, desecho: 7, vidaUtil: 8, etiquetas: 9, declManuales: 10, infoCientifica: 11, riesgos: 12, normas: 13, historial: 14, clinicos: 15, calidad: 16, declIps: 17, declTecControlada: 18 }],
  "IIb-fab": ["03.1_Riesgo_IIb_y_III_fabricar_y_vender", { descripcion: 1, estudios: 2, conformidad: 3, esterilizacion: 4, desecho: 5, vidaUtil: 6, etiquetas: 7, declManuales: 8, infoCientifica: 9, riesgos: 10, normas: 11, clinicos: 12, calidad: 13, declIps: 14, declTecControlada: 15 }],
};

const OTROS_COMUNES = [
  "Todos los documentos deben estar foliados (numerados). No se aceptan tachones ni enmendaduras.",
  "Si el nombre del producto no coincide con el del CVL o la declaración de conformidad, se acepta una declaración del fabricante que aclare el nombre del dispositivo.",
  "Presentación comercial: la que establece el fabricante en la etiqueta, construida con las listas desplegables del formulario. Para amparar muestra gratis, marque la presentación y adjunte el rótulo con esa observación.",
  "Los estudios y documentos técnicos pueden venir en idioma original con su resumen en castellano (Decreto 4725, art. 49).",
  "Advertencias, contraindicaciones y precauciones: la información más relevante que el fabricante considere, acorde a la ficha técnica, catálogos, manuales o insertos.",
  "Documentos expedidos en el extranjero con información oficial: Decreto 4725, art. 44, y art. 251 del Código General del Proceso.",
  "El INVIMA puede pedir información adicional de seguridad con justificación técnica (Decreto 4725, art. 18 lit. i).",
  "El formulario lo firma el director técnico del establecimiento importador, como aval de la información, además del representante legal o apoderado (Decreto 4725, art. 18 lit. a; Resolución 4002 de 2007).",
];
const OTROS_EB = [
  "Para equipos biomédicos de riesgo I y IIa la sigla del número de registro sanitario es DM; para los de tecnología controlada IIb y III es EBC (permiso de comercialización). El equipo de resonancia magnética se concede como permiso de comercialización EBC de riesgo IIa.",
  "Si el software es de riesgo IIb o III, no se aprueba como permiso de comercialización (EBC) sino como dispositivo médico (DM).",
];
const OTROS_DM = [
  "Esterilización: indique si el producto es estéril y el método del fabricante; si no es estéril, el fabricante debe indicar que no aplica vida útil.",
];

const TRAMITES = [];
for (const producto of ["eb", "dm"]) for (const r of ["I", "IIa", "IIb"]) for (const modalidad of ["importar", "fabricar"]) {
  const items = producto === "eb" ? EB_ITEMS : DM_ITEMS;
  const mod = modalidad === "importar" ? "imp" : "fab";
  const docs = items.filter(([n, , imp]) => NUMERALES[producto][r].includes(n) && !(imp && mod === "fab")).map(([n, id]) => [id, n]);
  const hom = modalidad !== "importar" ? null : producto === "eb"
    ? (r === "IIb" ? null : "Si el equipo proviene de un país de referencia, el Decreto 3275 de 2009 homologa para equipos de tecnología no controlada (riesgo I y IIa) los numerales 9, 11 y 12 (no aplica a modificaciones).")
    : (r === "IIb" ? "Si el producto proviene de un país de referencia, el Decreto 3275 de 2009 homologa los numerales 9, 11, 12 y 19 para riesgo IIb (no aplica a modificaciones)."
      : "Si el producto proviene de un país de referencia, el Decreto 3275 de 2009 homologa los numerales 9, 11 y 12 para riesgo I y IIa (no aplica a modificaciones).");
  TRAMITES.push({
    id: `${producto}-${r}-${mod}`, grupo: "rs", producto, riesgo: r, modalidad, docs,
    hoja: producto === "eb" ? "(EB)" : "(DM)",
    archivo: `Formulario ASS-RSA-FM007 v17, hoja ${producto === "eb" ? "(EB)" : "(DM)"}, tabla de documentos anexos`,
    lista: producto === "eb" ? LISTAS_EB[`${r}-${mod}`] : null,
    homologacion: hom,
    otros: [...OTROS_COMUNES, ...(producto === "eb" ? OTROS_EB : OTROS_DM)],
  });
}

/* ---------- Modificaciones automáticas ----------
 * Hoja "MODIFICACIONES AUTOMATICAS" del Formulario ASS-RSA-FM007 v17: todas las modificaciones con sus documentos.
 * Cada documento se registra en DOCUMENTOS con el id m<Mod>_<n>.
 */
const DILIG = "En el ítem 2.2 del formulario: 1) señale la letra del motivo de la modificación; 2) en \"Actualmente figura en el Registro\" cite lo que está autorizado; 3) en \"Como debe figurar en la Resolución de esta modificación\" cite cómo debe quedar (se transcribe textualmente en la resolución).";
const diligenciamiento = (extra) => ({ titulo: "Diligenciamiento del formulario", texto: DILIG + (extra ? " " + extra : ""), base: "formulario", modelos: ["cartaModificacion"] });
const CVL_REQ = "1) Expedido por la entidad competente. 3) Si no declara vigencia, vale un (1) año desde su expedición. 4) Consularizado y legalizado, o apostillado (Convención de La Haya). 5) Con traducción oficial.";
const EXIST_NAC = "Empresas nacionales: se valida en el RUES (Decreto 019 de 2012).";
const EXIST_EXT = "Empresas extranjeras: documento expedido por una autoridad competente del país de origen; NO se acepta uno emitido por el mismo titular o fabricante.";
const SGC = { titulo: "Certificación del sistema de gestión de calidad, BPM o su equivalente", base: "existencia",
  texto: "Nacionales: se verifica en las bases de la Dirección de Dispositivos Médicos el Certificado de Condiciones Sanitarias y si ampara el producto; si el fabricante tiene certificación de calidad (por ejemplo ISO 13485, ISO 9001), apórtela. Extranjeras: certificado de calidad expedido por una autoridad competente del país de origen; NO se acepta uno emitido por el mismo titular o fabricante." };
const CERT_FAB = { titulo: "Certificación del fabricante", modelos: ["certFabricante"],
  texto: "1) Indica el nombre del producto objeto de la modificación. 2) Precisa que el producto mantiene sus características tal como está autorizado y no se modifica. 3) Rotulada y firmada por el fabricante." };
const REL_COM = (accion) => ({ titulo: `Documento que demuestre la relación comercial con el fabricante que se va a ${accion}`,
  texto: "Nacionales: contrato de maquila firmado por el fabricante aprobado y el nuevo, con el nombre del producto autorizado, las obligaciones y el objeto del contrato. Extranjeras: 1) contrato de maquila, o 2) certificado de la casa matriz que demuestre que son filiales o subsidiarias, o 3) CVL donde figuren el fabricante legal y la planta objeto de la adición." });
const CESION = { titulo: "Documento de cesión", modelos: ["cesion"],
  texto: "1) Manifiesta, en un documento conjunto (firmado por cedente y cesionario) o en dos separados, la intención de transferir la titularidad y su aceptación. 2) Solo el titular del registro puede ceder. 3) Identifica el objeto con número de registro, número de expediente, nombre del producto y marca, si aplica. 4) Firmado por los representantes legales del cedente y del cesionario." };
const AUT_CESIONARIO = { titulo: "Autorización del fabricante o su autorizado", modelos: ["autorizacionFabricante"],
  texto: "Documento del fabricante o su autorizado que establezca la relación entre el cesionario y el fabricante responsable." };
const JUSTIFICATIVO = (texto) => ({ titulo: "Documento justificativo", texto, modelos: ["cartaModificacion"] });

const MODIFICACIONES = [
  { id: "A", letras: "A", tipo: "legal", nombre: "Cambio de titular", lista: "10_Cambio_de_titular",
    docs: [CESION, AUT_CESIONARIO, { titulo: "Existencia y representación legal", base: "existencia", texto: `${EXIST_NAC} ${EXIST_EXT}` }, diligenciamiento()] },
  { id: "B", letras: "B, F, K, Ñ2", tipo: "legal", nombre: "Cambio de razón social del titular, fabricante, importador o acondicionador",
    docs: [
      { titulo: "Existencia y representación legal", base: "existencia", modelos: ["declCambioFabricante"],
        texto: "Nacionales: el cambio de razón social se valida en el RUES (Decreto 019 de 2012) y en las bases de Certificaciones de la Dirección de Dispositivos Médicos. Titular y fabricante extranjeros: documento de autoridad competente del país de origen (no uno emitido por el mismo titular o fabricante) o, en su defecto, el CVL que refleje el nuevo nombre, acompañado de la declaración del fabricante que indique el cambio." },
      { titulo: "Etiqueta del fabricante y/o sticker del importador", base: "etiquetas", modelos: ["sticker"],
        texto: "Fabricante: etiquetas donde se evidencie el cambio de razón social. Importador: sticker con su nombre, domicilio y número de registro o permiso. Si la etiqueta de origen trae preimpresa la información del importador, aporte esa etiqueta. No se aceptan etiquetas con cambios diferentes a los ya autorizados." }] },
  { id: "C", letras: "C", tipo: "legal", nombre: "Adición de titular",
    docs: [CESION, AUT_CESIONARIO, { titulo: "Existencia y representación legal", base: "existencia", texto: `${EXIST_NAC} ${EXIST_EXT}` }] },
  { id: "D", letras: "D, G, L, Ñ3", tipo: "legal", nombre: "Cambio de domicilio del titular, fabricante, importador o acondicionador",
    docs: [
      { titulo: "Existencia y representación legal", base: "existencia", modelos: ["declCambioFabricante"],
        texto: "Nacionales: el cambio de domicilio se valida en el RUES y en las bases de Certificaciones de la Dirección de Dispositivos Médicos. Extranjeras: documento de autoridad competente del país de origen (no uno emitido por el mismo titular o fabricante) o el CVL que refleje la nueva dirección, con la declaración del fabricante o titular que indique el cambio." },
      { titulo: "Etiqueta del fabricante y/o sticker del importador", base: "etiquetas", modelos: ["sticker"],
        texto: "Fabricante: etiquetas con la nueva dirección. Importador: rótulo o sticker con el nuevo domicilio. Si la etiqueta de origen trae preimpresa la información del importador, aporte esa etiqueta. No se aceptan etiquetas con cambios diferentes a los ya autorizados." },
      { titulo: "CCAA (cambio de domicilio de importador o acondicionador)", base: "ccaa",
        texto: "El certificado debe estar vigente; se valida con las bases de Certificaciones de la Dirección de Dispositivos Médicos (Decreto 019 de 2012). Importadores de equipos biomédicos para uso propio: en \"debe figurar en la resolución\" indique el nombre de la institución con la leyenda \"solo para uso propio\"." }] },
  { id: "E", letras: "E", tipo: "legal", nombre: "Cambio de fabricante",
    docs: [CERT_FAB, SGC,
      { titulo: "Certificado de venta libre", base: "cvl", texto: `${CVL_REQ} 2) Indica el nombre del fabricante que se va a cambiar y el nombre del dispositivo con sus referencias o modelos autorizados en el registro.` },
      { titulo: "Etiqueta del fabricante", base: "etiquetas", texto: "Tal como proviene del país de origen, con nombre y domicilio del fabricante y el nombre del producto con sus referencias o modelos como están autorizados. Si se adicionan sitios de manufactura, basta con el fabricante legal y el país de manufactura (por ejemplo \"made in Spain\")." },
      { titulo: "Insertos originales", texto: "1) Nombre del producto, indicaciones de uso, contraindicaciones y advertencias tal como están autorizados. 2) En idioma original y en castellano. 3) Con la información del fabricante y su domicilio (o fabricante legal y país de manufactura si se adicionan sitios)." },
      REL_COM("cambiar")] },
  { id: "H", letras: "H", tipo: "legal", nombre: "Adición de fabricante", lista: "08_Adicion_de_fabricante",
    docs: [{ titulo: "Existencia y representación legal", base: "existencia", texto: `${EXIST_NAC} ${EXIST_EXT}` }, SGC, CERT_FAB,
      { titulo: "Certificado de venta libre", base: "cvl", texto: `${CVL_REQ} 2) Indica el fabricante a adicionar y el nombre del dispositivo con sus referencias o modelos autorizados en el registro.` },
      { titulo: "Etiqueta del fabricante", base: "etiquetas", texto: "Tal como proviene del país de origen, con nombre y domicilio del fabricante y el nombre del producto con sus referencias o modelos como están autorizados en el registro." },
      REL_COM("adicionar")] },
  { id: "I", letras: "I, N, Ñ5", tipo: "legal", nombre: "Exclusión de fabricante, importador o acondicionador",
    docs: [diligenciamiento()] },
  { id: "J", letras: "J, M, Ñ1, Ñ4", tipo: "legal", nombre: "Adición o cambio de importador o acondicionador", lista: "09_Adicion_de_importador",
    docs: [
      { titulo: "Autorización del titular", modelos: ["autorizacionTitular"], texto: "1) Indica el nombre del importador con su domicilio. 2) Indica los roles y actividades que desempeñará el nuevo importador en el registro. 3) Firmada y autorizada por el titular del registro o permiso de comercialización." },
      { titulo: "Existencia y representación legal", base: "existencia", texto: EXIST_NAC },
      { titulo: "CCAA del importador o acondicionador", base: "ccaa", modelos: ["usoPropio"], texto: "Debe estar vigente; se valida con las bases de Certificaciones de la Dirección de Dispositivos Médicos. Importadores de equipos biomédicos para uso propio: en \"debe figurar en la resolución\" indique el nombre de la institución con la leyenda \"(Solo para uso propio)\". Ej.: Adicionar a: \"Nombre del importador\" (Solo para uso propio)." },
      { titulo: "Sticker o rótulo del importador", base: "etiquetas", modelos: ["sticker"], texto: "Con los datos del nuevo importador y su domicilio, nombre del producto, modelo y/o referencias y número de registro o permiso de comercialización. No puede tapar información del fabricante." },
      diligenciamiento("Diligencie la dirección y el domicilio completos del importador y del acondicionador. Si adiciona un acondicionador para un importador ya aprobado, indique a cuál corresponde (ej.: \"Adición del acondicionador B para el importador A\").")] },
  { id: "O", letras: "O1, O2", tipo: "tecnica", nombre: "Cambio del nombre del producto o del nombre genérico",
    docs: [diligenciamiento("Aclare si el cambio es del nombre del producto o del nombre genérico."),
      JUSTIFICATIVO("Carta o documento del titular del registro que justifique el cambio de nombre del producto."),
      { titulo: "CVL y declaración de conformidad", base: "cvl", texto: "Importados: el nombre solicitado debe coincidir con el del CVL o, en su defecto, con la declaración de conformidad del fabricante. Nacionales: se acepta la declaración de conformidad del fabricante nacional. El CVL aplica para el cambio de nombre del producto; para el cambio de nombre genérico basta la declaración de conformidad. " + CVL_REQ },
      { titulo: "Insertos originales", texto: "1) Nuevo nombre del producto, indicaciones de uso, contraindicaciones y advertencias tal como están autorizados. 2) Idioma original y castellano. 3) Información del fabricante con su domicilio." },
      { titulo: "Etiquetas y/o sticker", base: "etiquetas", modelos: ["sticker"], texto: "Etiquetas del fabricante y sticker del importador con el nuevo nombre del producto, manteniendo las demás condiciones autorizadas." }] },
  { id: "P", letras: "P1, P2, P3", tipo: "tecnica", nombre: "Presentación comercial: adición, cambio o exclusión",
    docs: [diligenciamiento("Registre la cantidad con unidades tal como se comercializa (caja por unidad, empaque individual, blíster, set…). Si incluye muestras gratis o sin valor comercial, indique a qué presentación corresponden."),
      { titulo: "Insertos originales", texto: "1) Nombre del producto con sus presentaciones comerciales, indicaciones de uso, contraindicaciones y advertencias tal como están autorizados. 2) Idioma original y castellano. 3) Información del fabricante con su domicilio." },
      { titulo: "Etiqueta original", base: "etiquetas", texto: "Etiquetas del fabricante con las nuevas presentaciones comerciales, manteniendo las demás condiciones autorizadas." }] },
  { id: "Q", letras: "Q1, Q2", tipo: "tecnica", nombre: "Sistemas y subsistemas (partes de equipos biomédicos)", si: (c) => c.producto === "eb",
    docs: [JUSTIFICATIVO("Justificación del motivo por el que se adicionan sistemas o subsistemas y las diferencias con lo autorizado."),
      { titulo: "Catálogos", texto: "Los catálogos o manuales deben relacionar los subsistemas (partes) a adicionar, indicando el folio donde se evidencian." },
      diligenciamiento()] },
  { id: "R", letras: "R1, R2, R3", tipo: "tecnica", nombre: "Material de envase primario, secundario o empaque",
    docs: [
      { titulo: "Estudios técnicos", base: "estudios", texto: "Emitidos por el fabricante, justifican el cambio de envase y garantizan la integridad del producto: certificado de análisis del producto terminado o informe de pruebas avalado por el fabricante autorizado, con especificaciones y rangos de aceptabilidad." },
      { titulo: "Estudios de estabilidad", base: "vidaUtil", texto: "Cuando la vida útil dependa del empaque que cambia: estudios que demuestren la vida útil aprobada dentro del nuevo empaque, con metodología, resultados y conclusiones." },
      { titulo: "Especificaciones técnicas", texto: "Documento o declaración del fabricante con las especificaciones de los nuevos materiales de envase." },
      { titulo: "Etiqueta original", base: "etiquetas", texto: "Etiquetas del fabricante con el nuevo material de envase primario, secundario o empaque." }] },
  { id: "S", letras: "S1, S2, S3", tipo: "tecnica", nombre: "Etiquetas, stickers e insertos: adición, cambio o exclusión",
    docs: [JUSTIFICATIVO("Carta o documento con la justificación descriptiva del cambio, la adición o la exclusión de etiquetas, stickers o insertos."),
      { titulo: "Insertos o manuales", texto: "Para adición o cambio, el inserto o manual donde se evidencien los cambios (si aplica)." },
      { titulo: "Etiqueta o sticker", base: "etiquetas", modelos: ["sticker"], texto: "En la etiqueta del fabricante o el sticker del importador se debe evidenciar lo descrito en el documento justificativo." },
      diligenciamiento("En \"Como debe figurar en la Resolución\" describa los cambios (no cite folios ni incluya imágenes).")] },
  { id: "T", letras: "T1, T2, T3", tipo: "tecnica", nombre: "Vida útil: adición, cambio o exclusión",
    docs: [
      { titulo: "Estudios de estabilidad (dispositivos médicos)", base: "vidaUtil", si: (c) => c.producto === "dm", texto: "Estudios de estabilidad que validen la vida útil atribuida, con resumen del método, verificación, validación y resultado final." },
      { titulo: "Declaración del fabricante y estudios de estabilidad (equipos biomédicos)", base: "vidaUtil", si: (c) => c.producto === "eb", modelos: ["vidaUtil"], texto: "Estudios de estabilidad que validen la vida útil del equipo; si no puede sustentarla, declaración del fabricante que certifique la vida útil. Accesorios o dispositivos estériles de fábrica usados con el equipo: estudios de estabilidad." }] },
  { id: "U", letras: "U1, U2, U3", tipo: "tecnica", nombre: "Marca: adición, cambio o exclusión",
    docs: [diligenciamiento(), { titulo: "Etiqueta original", base: "etiquetas", texto: "Etiquetas originales donde se evidencie el cambio o la adición de marca." }] },
  { id: "V", letras: "V", tipo: "tecnica", nombre: "Cambio de la modalidad del registro",
    docs: [JUSTIFICATIVO("Justificación del cambio de modalidad. Solo se puede cambiar de \"importar y vender\" a \"importar, empacar y vender\"; para otras modalidades se requiere un registro o permiso nuevo."),
      { titulo: "CCAA o condiciones sanitarias", base: "ccaa", texto: "Se valida con las bases del INVIMA (Decreto 019 de 2012); aporte el radicado del certificado." }] },
  { id: "W", letras: "W1, W2, W3", tipo: "tecnica", nombre: "Indicaciones de uso: adición, cambio o exclusión",
    docs: [JUSTIFICATIVO("Justificación de la adición, el cambio o la exclusión de indicaciones de uso. Estos cambios no pueden afectar el diseño ni la seguridad autorizados; si lo hacen, se requiere un registro o permiso nuevo."),
      { titulo: "Inserto o manuales", texto: "El uso debe estar acorde con el inserto o manual de los modelos o referencias aprobados." },
      { titulo: "Etiqueta original", base: "etiquetas", texto: "Si la indicación de uso está en las etiquetas, también debe actualizarse." }] },
  { id: "X", letras: "X", tipo: "tecnica", nombre: "Cambio de la clasificación de riesgo",
    docs: [JUSTIFICATIVO("Carta o documento del titular que justifique el cambio de clasificación de riesgo."),
      { titulo: "Documentos técnicos según el nuevo riesgo", base: "infoCientifica", texto: "Dispositivos médicos de I a IIa: información científica de seguridad (evaluación biológica para lo que tiene contacto directo con el paciente) y análisis de riesgos. De IIa a IIb o III: estudios clínicos. Equipos biomédicos de I a IIa: pruebas eléctricas y de compatibilidad electromagnética, evaluación biológica de accesorios en contacto con el paciente y análisis de riesgos. De IIa a IIb o III: estudios clínicos, certificado de calidad, declaración de la IPS y declaración del fabricante o representante (art. 24 lit. c)." },
      { titulo: "Etiqueta original e inserto", base: "etiquetas", modelos: ["sticker"], texto: "Si un equipo biomédico pasa de IIa a IIb o III, aporte el sticker del importador con \"Permiso de Comercialización\" y la nomenclatura EBC (ej.: Permiso de Comercialización INVIMA 2020EBC-XXXX)." }] },
  { id: "Y1", letras: "Y1", tipo: "tecnica", nombre: "Adición de referencias o modelos", lista: "04_Adicion_de_referencias",
    docs: [JUSTIFICATIVO("Justificación de la adición de referencias, con las diferencias entre las registradas y las nuevas, demostrando que mantienen la misma indicación de uso y principio de funcionamiento."),
      { titulo: "Certificado de venta libre", base: "cvl", texto: `Importados: el CVL debe evidenciar las referencias o modelos a adicionar. ${CVL_REQ} 2) Indica las nuevas referencias, el nombre del dispositivo y el nombre y domicilio del fabricante aprobado. Las familias, referencias, modelos o códigos se aprueban tal como los describe el CVL (Circular 5000-001-22, numeral II, punto 7).` },
      { titulo: "Declaración de conformidad", base: "conformidad", texto: "Dispositivos médicos: si el CVL solo declara familias, la declaración del fabricante debe indicar que bajo esas familias están las referencias a adicionar, que deben coincidir con las del formulario. Equipos biomédicos: declaración con las normas internacionales de referencia, el nombre del equipo y los modelos o referencias a adicionar. No reemplaza el CVL." },
      { titulo: "Catálogos", texto: "Con las referencias o modelos a adicionar, que deben tener la misma indicación de uso y aplicación que las autorizadas." },
      { titulo: "Estudios técnicos y comprobaciones analíticas", base: "estudios", texto: "Certificado de análisis del producto terminado con especificaciones y rangos de aceptación, o resumen de la verificación y validación del diseño, para las referencias o modelos a adicionar." },
      { titulo: "Etiqueta original e inserto", base: "etiquetas", texto: "Etiquetas del fabricante con nombre del producto, referencias o modelos y nombre y domicilio del fabricante aprobado, para las referencias a adicionar." }] },
  { id: "Y2", letras: "Y2", tipo: "tecnica", nombre: "Exclusión de referencias o modelos",
    docs: [diligenciamiento()] },
  { id: "Z", letras: "Z1, Z2, Z3", tipo: "tecnica", nombre: "Observaciones, advertencias, contraindicaciones y precauciones especiales",
    docs: [JUSTIFICATIVO("Justificación de la adición de observaciones o advertencias, con las diferencias frente a lo registrado y manteniendo la misma indicación de uso y principio de funcionamiento."),
      diligenciamiento(),
      { titulo: "Etiqueta original e inserto", base: "etiquetas", texto: "Etiquetas e inserto con las observaciones o advertencias que se desean adicionar. No aplica para exclusión." }] },
];
for (const m of MODIFICACIONES) m.docs.forEach((d, i) => { DOCUMENTOS[`m${m.id}_${i + 1}`] = d; });

/* Documentos para todas las modificaciones */
const MOD_COMUNES = [["formulario", 1], ["pago", 2], ["poder", 3]];
const MOD_OTROS = [
  "Los documentos oficiales de carácter legal del exterior van apostillados o consularizados y legalizados, con traducción oficial si no están en español. Los documentos legales que no son oficiales pueden ir con traducción simple.",
  "Los documentos del exterior tienen la vigencia que indiquen; si no la indican, un (1) año (Decreto 4725, art. 44).",
  "La información técnica debe venir en español.",
  "El Decreto 3275 de 2009 no aplica a ningún trámite de modificación.",
  "La solicitud de modificación automática debe estar acorde con el Decreto 582 de 2017, art. 2.",
  "Las etiquetas originales son la copia de la etiqueta con la que se comercializará el producto en Colombia; no se envía la etiqueta física.",
];

/* Tarifas vistas en el Formulario ASS-RSA-FM007 v17 (verificar cada año en el Manual Tarifario) */
const TARIFAS = [
  { tipo: "Registro de dispositivo médico, riesgo I y IIa", codigo: "3003", excepcion: "90091" },
  { tipo: "Registro de dispositivo médico, riesgo IIb y III", codigo: "3004", excepcion: "90092" },
  { tipo: "Registro de equipo biomédico, riesgo I y IIa", codigo: "3003", excepcion: "90091" },
  { tipo: "Permiso de equipo biomédico de tecnología controlada, IIb y III", codigo: "3005", excepcion: "—" },
  { tipo: "Modificación legal", codigo: "4001-36", excepcion: "90116" },
  { tipo: "Modificación técnica", codigo: "4001-37", excepcion: "90117" },
  { tipo: "Modificación técnica y legal", codigo: "4001-38", excepcion: "90118" },
];

/* ---------- Lecciones de requerimientos del INVIMA ----------
 * docs: documentos (o su base) a los que se adjunta la alerta · si: condición opcional
 */
const LECCIONES = [
  { id: "trazabilidad", docs: ["cvl", "conformidad", "formulario"],
    texto: "Formulario, CVL, etiquetas e información técnica deben ser trazables y concordantes entre sí. Cada referencia o código va en el formulario con su descripción, tal como aparece en el CVL; si el fabricante identifica referencias individuales (por tamaño, diámetro, longitud…), no se pueden declarar agrupadas por modelo o familia.",
    fuente: "Circular Externa 5000-0001-22, citada por el INVIMA en un requerimiento" },
  { id: "conformidadNoReemplaza", docs: ["conformidad", "cvl"],
    texto: "La declaración de conformidad del fabricante sirve para aclarar códigos o familias, pero no reemplaza ni sustituye el CVL expedido por la autoridad sanitaria.",
    fuente: "Circular Externa 5000-0001-22" },
  { id: "traduccionCvl", docs: ["cvl"],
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
  { id: "etiquetasOriginales", docs: ["etiquetas"],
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
    texto: "El historial comercial debe nombrar exactamente los modelos del trámite, escritos igual que en el formulario." },
];

/* Plazos que el INVIMA indica en sus actos */
const PLAZOS = [
  "Auto de requerimiento: 90 días hábiles para responder; si no, hay desistimiento tácito. No procede prórroga ni recurso.",
  "Resolución que niega: solo procede recurso de reposición, dentro de los 10 días siguientes a la notificación.",
];

/* ---------- Notas prácticas del gestor (no son requisitos del INVIMA) ---------- */
const NOTAS = [
  { id: "finales", docs: ["formulario", "poder", "pago", "normas"], texto: "Estos documentos se preparan al final del proceso; no los marque como faltantes durante la revisión del dossier." },
  { id: "traducciones", docs: ["cvl"], texto: "Las traducciones se generan al final de la revisión. La única que requiere firma de traductor oficial en cada página es la del CVL." },
  { id: "cvlCopia", docs: ["cvl"], texto: "El CVL no puede indicar que es una copia." },
  { id: "certLegal", docs: ["existencia"], texto: "La certificación legal del fabricante no se exige si el importador cuenta con cámara de comercio." },
  { id: "alcanceCcaa", docs: ["ccaa"], texto: "Verifique la vigencia del CCAA y que su alcance cubra el tipo de producto del trámite (dispositivo médico, equipo biomédico, tecnología controlada…). Si está en actualización o recertificación, anexe el certificado anterior con el radicado de la solicitud y una carta aclaratoria." },
  { id: "desechoCarta", docs: ["desecho"], texto: "La disposición final es válida si el importador la declara en una carta firmada (por ejemplo, contrato con una empresa gestora autorizada)." },
  { id: "noEsteril", docs: ["esterilizacion"], si: (c) => !c.esteril, texto: "Aunque el producto no sea estéril, el numeral de esterilización lleva la carta de limpieza y desinfección del fabricante; no lo marque como N/A." },
  { id: "stickerGestor", docs: ["etiquetas"], texto: "El sticker del importador lo elabora el gestor; no se le pide al cliente." },
  { id: "simbologia", docs: ["etiquetas"], texto: "Las etiquetas de fábrica deben usar simbología internacional (ISO 15223-1)." },
  { id: "comoFigura", docs: ["formulario"], si: (c) => c.grupo === "mod", texto: "En modificaciones es válido escribir \"COMO ACTUALMENTE FIGURA EN EL REGISTRO\" en la columna \"Actualmente figura en el registro\"." },
  { id: "foliado", docs: ["formulario"], texto: "Revise que los archivos estén bien numerados (foliados) y que ninguno mezcle partes de otro requisito. Registre el rango de folios de cada numeral: con eso se llena la columna FOLIO del formulario." },
];
