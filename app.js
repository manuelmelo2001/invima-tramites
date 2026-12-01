/* Asistente de trámites INVIMA — lógica de la interfaz.
 * El contenido regulatorio vive en data/tramites.js y data/listas.js.
 * Todo se guarda en el navegador (localStorage); no hay servidor.
 */
(function () {
  "use strict";

  const STORE_KEY = "invimaTramites.v1";
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const vacio = (s) => !String(s ?? "").trim();

  const ESTADOS = [
    ["", "Sin revisar"],
    ["cumple", "Cumple"],
    ["parcial", "Parcial"],
    ["no-cumple", "No cumple"],
    ["no-verificable", "No verificable"],
  ];

  /* ---------- Estado ---------- */
  const defaults = () => ({
    config: { grupo: "rs", solicitud: "nuevo", producto: "eb", clase: "I", modalidad: "importar", mod: "mod-referencias",
      esteril: false, vidaUtil: false, implantable: false, contacto: false, apoderado: false, poderExterior: false },
    checklist: {},
    form: {},
    pres: [],
    comp: [],
    refs: [],
    ui: { tab: "chequeo", notas: true, stickerRef: 0 },
  });

  let state = defaults();
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (saved && typeof saved === "object") state = mergeState(saved);
  } catch (e) { /* almacenamiento no disponible */ }

  function mergeState(s) {
    const d = defaults();
    return {
      config: { ...d.config, ...(s.config || {}) },
      checklist: s.checklist && typeof s.checklist === "object" ? s.checklist : {},
      form: s.form && typeof s.form === "object" ? s.form : {},
      pres: Array.isArray(s.pres) ? s.pres : [],
      comp: Array.isArray(s.comp) ? s.comp : [],
      refs: Array.isArray(s.refs) ? s.refs : [],
      ui: { ...d.ui, ...(s.ui || {}) },
    };
  }

  let saveTimer;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* sin persistencia */ }
    }, 250);
  }

  /* ---------- Contexto del trámite ---------- */
  function ctx() {
    const c = state.config;
    const riesgo = c.clase === "III" ? "IIb" : c.clase;
    return {
      ...c,
      riesgo,
      permiso: c.producto === "eb" && (c.clase === "IIb" || c.clase === "III"),
      poderExterior: c.apoderado && c.poderExterior,
    };
  }

  function tramiteActual() {
    const c = ctx();
    if (c.grupo === "mod") return TRAMITES.find((t) => t.id === c.mod);
    const pref = c.producto === "dm" ? "dm" : "rs";
    return TRAMITES.find((t) => t.id === `${pref}-${c.riesgo}-${c.modalidad === "importar" ? "imp" : "fab"}`);
  }

  function hojaFormulario() {
    const c = state.config;
    if (c.grupo === "mod") return "MODIFICACIONES AUTOMATICAS (confirme la hoja de su modificación en el instructivo)";
    if (c.producto === "eb") return c.solicitud === "renovacion" ? "RENOV (EB)" : "(EB) EQUIPOS BIOMÉDICOS";
    return c.solicitud === "renovacion" ? "RENOVA (DM)" : "(DM) DISPOSITIVOS MÉDICOS";
  }

  function nombreTramite(t) {
    const c = state.config;
    if (t.grupo === "mod") return t.nombre;
    const clase = c.clase === "IIb" || c.clase === "III" ? "IIb y III" : c.clase;
    const sol = c.solicitud === "renovacion" ? "Renovación" : "Registro nuevo";
    const tipo = ctx().permiso ? "permiso de comercialización" : "registro sanitario";
    return `${sol} · ${tipo} · riesgo ${clase}, ${c.modalidad === "importar" ? "importar y vender" : "fabricar y vender"}`;
  }

  /* ---------- Configuración ---------- */
  const configForm = $("#configForm");

  function pintarConfig() {
    const c = state.config;
    $$("input[name=grupo]", configForm).forEach((r) => (r.checked = r.value === c.grupo));
    ["solicitud", "producto", "clase", "modalidad", "mod"].forEach((k) => (configForm.elements[k].value = c[k]));
    ["esteril", "vidaUtil", "implantable", "contacto", "apoderado", "poderExterior"].forEach((k) => (configForm.elements[k].checked = !!c[k]));
    visibilidadConfig();
  }

  function visibilidadConfig() {
    const c = state.config;
    $$("[data-show]", configForm).forEach((el) => (el.hidden = el.dataset.show !== c.grupo));
    $("[data-show-if=apoderado]").hidden = !c.apoderado;
  }

  configForm.addEventListener("change", (e) => {
    const el = e.target;
    if (!el.name) return;
    state.config[el.name] = el.type === "checkbox" ? el.checked : el.value;
    visibilidadConfig();
    renderTodo();
    save();
  });

  /* ---------- Lista de chequeo ---------- */
  function itemsTramite() {
    const t = tramiteActual();
    const c = ctx();
    const comunes = t.numerados ? [] : (t.grupo === "mod" ? COMUNES_MOD(c) : COMUNES_RS(c)).map((id) => ({ id, n: null, grupo: "comun" }));
    const especificos = t.docs.map(([id, n]) => ({ id, n, grupo: "especifico" }));
    const todos = [...comunes, ...especificos];
    // Los documentos de la hoja (DM) comparten alertas con su equivalente de equipo biomédico (campo base)
    const base = (id) => DOCUMENTOS[id].base || id;
    const aplicaDoc = (id) => !DOCUMENTOS[id].si || DOCUMENTOS[id].si(c);
    const presentes = new Set(todos.filter((it) => aplicaDoc(it.id)).map((it) => base(it.id)));
    // Cada alerta se muestra una sola vez, en el primer documento de su lista que esté en el trámite
    const hogar = (x) => (!x.si || x.si(c)) ? x.docs.find((d) => presentes.has(d)) : null;
    return todos.map((it) => {
      const doc = DOCUMENTOS[it.id];
      const aplica = aplicaDoc(it.id);
      const b = base(it.id);
      return { ...it, doc, aplica, lecciones: aplica ? LECCIONES.filter((l) => hogar(l) === b) : [], notas: aplica ? NOTAS.filter((n) => hogar(n) === b) : [] };
    });
  }

  function estadoDe(tid, did) {
    return (state.checklist[tid] && state.checklist[tid][did]) || { estado: "", ubic: "", obs: "" };
  }

  function renderChecklist() {
    const t = tramiteActual();
    const items = itemsTramite();
    const cont = $("#checklist");
    const html = [];
    let grupoPrevio = null;
    for (const it of items) {
      if (it.grupo !== grupoPrevio) {
        html.push(`<h3 class="group-title">${it.grupo === "comun" ? "Documentos comunes (tabla de anexos del formulario)" : t.numerados ? "Documentos anexos · hoja (DM) del formulario" : `Requisitos específicos · ${esc(t.archivo)}`}</h3>`);
        grupoPrevio = it.grupo;
      }
      const st = estadoDe(t.id, it.id);
      const fuente = it.n ? (t.numerados ? `Numeral ${it.n} de la tabla de anexos, hoja (DM) del formulario ASS-RSA-FM007 v17` : `Numeral ${it.n} de la lista oficial ${t.archivo}`) : "Formulario Único ASS-RSA-FM007";
      const badges = [];
      if (!it.aplica) badges.push('<span class="badge">No aplica con la configuración actual</span>');
      if (it.doc.alFinal) badges.push('<span class="badge final">Se completa al final</span>');
      html.push(`
        <article class="req${it.aplica ? "" : " na"}" data-doc="${it.id}" data-estado="${it.aplica ? esc(st.estado) : ""}">
          <span class="req-n">${it.n ?? "•"}</span>
          <div class="req-body">
            <div class="req-head"><h4 class="req-title">${esc(it.doc.titulo)}</h4>${badges.join("")}</div>
            <p class="req-text">${esc(it.doc.texto)}</p>
            <p class="req-src">${esc(fuente)}${it.doc.norma ? " · " + esc(it.doc.norma) : ""}</p>
            ${it.aplica ? `
            <div class="req-fields">
              <select data-k="estado" aria-label="Estado de ${esc(it.doc.titulo)}">${ESTADOS.map(([v, l]) => `<option value="${v}"${st.estado === v ? " selected" : ""}>${l}</option>`).join("")}</select>
              <input data-k="ubic" placeholder="Documento y página" value="${esc(st.ubic)}" aria-label="Documento y página" />
              <input data-k="obs" placeholder="Observación" value="${esc(st.obs)}" aria-label="Observación" />
            </div>` : ""}
            ${it.lecciones.length ? `<div class="callout lesson"><span class="k">Lo que el INVIMA ha objetado</span>${it.lecciones.map((l) => `<p>${esc(l.texto)}${l.fuente ? ` <span class="src">(${esc(l.fuente)})</span>` : ""}</p>`).join("")}</div>` : ""}
            ${it.notas.length ? `<div class="callout nota"><span class="k">Criterio del gestor</span>${it.notas.map((n) => `<p>${esc(n.texto)}</p>`).join("")}</div>` : ""}
          </div>
        </article>`);
    }
    if (t.homologacion) html.unshift(`<div class="callout nota homologa"><span class="k">Países de referencia</span><p>${esc(t.homologacion)}</p></div>`);
    if (t.otros) html.push(`<h3 class="group-title">Otros elementos del trámite (instructivo del formulario)</h3><ul class="plain-list">${t.otros.map((o) => `<li>${esc(o)}</li>`).join("")}</ul>`);
    cont.innerHTML = html.join("");
    cont.classList.toggle("hide-notas", !state.ui.notas);
    $("#toggleNotas").checked = state.ui.notas;
    renderProgreso();
  }

  $("#checklist").addEventListener("input", (e) => {
    const k = e.target.dataset.k;
    if (!k) return;
    const art = e.target.closest(".req");
    const tid = tramiteActual().id;
    const did = art.dataset.doc;
    state.checklist[tid] = state.checklist[tid] || {};
    state.checklist[tid][did] = { ...estadoDe(tid, did), [k]: e.target.value };
    if (k === "estado") art.dataset.estado = e.target.value;
    renderProgreso();
    save();
  });

  function renderProgreso() {
    const t = tramiteActual();
    const items = itemsTramite().filter((it) => it.aplica);
    const cumple = items.filter((it) => estadoDe(t.id, it.id).estado === "cumple").length;
    const finales = items.filter((it) => it.doc.alFinal && estadoDe(t.id, it.id).estado !== "cumple").length;
    const pct = items.length ? Math.round((cumple / items.length) * 100) : 0;
    $("#progressBar").style.width = pct + "%";
    $("#progressText").textContent = `${cumple} de ${items.length} requisitos cumplen (${pct} %)` + (finales ? ` · ${finales} se completan al final` : "");

    const grupos = [
      ["no-cumple", "No cumple"],
      ["parcial", "Parcial"],
      ["no-verificable", "No verificable"],
      ["", "Sin revisar"],
    ];
    const bloques = grupos.map(([v, l]) => {
      const lista = items.filter((it) => !it.doc.alFinal && estadoDe(t.id, it.id).estado === v);
      return lista.length ? `<li><strong>${l}:</strong> ${lista.map((it) => esc((it.n ? it.n + ". " : "") + it.doc.titulo)).join(" · ")}</li>` : "";
    }).join("");
    $("#faltantes").innerHTML = bloques ? `<h3>Pendientes del dossier</h3><ul>${bloques}</ul><p class="note">No incluye los documentos que se completan al final.</p>` : (items.length ? '<h3>Pendientes del dossier</h3><p class="note">Todos los requisitos revisados cumplen.</p>' : "");
  }

  $("#toggleNotas").addEventListener("change", (e) => {
    state.ui.notas = e.target.checked;
    $("#checklist").classList.toggle("hide-notas", !state.ui.notas);
    save();
  });

  $("#btnResetChequeo").addEventListener("click", () => {
    if (!confirm("¿Borrar los estados y observaciones de la lista de chequeo de este trámite?")) return;
    delete state.checklist[tramiteActual().id];
    renderChecklist();
    save();
  });

  $("#btnPrint").addEventListener("click", () => window.print());

  $("#btnCsvChequeo").addEventListener("click", () => {
    const t = tramiteActual();
    const filas = [["Numeral", "Requisito", "Aplica", "Estado", "Documento y página", "Observación", "Se completa al final"]];
    for (const it of itemsTramite()) {
      const st = estadoDe(t.id, it.id);
      const etiqueta = (ESTADOS.find(([v]) => v === st.estado) || ESTADOS[0])[1];
      filas.push([it.n ?? "", it.doc.titulo, it.aplica ? "Sí" : "No", it.aplica ? etiqueta : "", st.ubic, st.obs, it.doc.alFinal ? "Sí" : ""]);
    }
    descargar(`chequeo_${t.id}.csv`, csv(filas), "text/csv");
  });

  /* ---------- Formulario ---------- */
  const dataForm = $("#dataForm");

  function pintarForm() {
    $$("input[name], textarea[name]", dataForm).forEach((el) => (el.value = state.form[el.name] ?? ""));
    renderTablas();
  }

  function editarCampo(e) {
    const el = e.target;
    if (el.name) {
      state.form[el.name] = el.value;
    } else if (el.dataset.t) {
      const fila = state[el.dataset.t][+el.dataset.i];
      if (!fila) return;
      fila[el.dataset.k] = el.type === "checkbox" ? el.checked : el.value;
    } else return;
    renderSalidas();
    save();
  }
  dataForm.addEventListener("input", editarCampo);
  dataForm.addEventListener("change", editarCampo);

  const opciones = (lista, actual) => lista.map((v) => `<option${v === actual ? " selected" : ""}>${esc(v)}</option>`).join("");

  function renderTablas() {
    const fila = (t, i, celdas) => `<tr>${celdas}<td><button class="del-btn" type="button" data-del="${t}" data-i="${i}" aria-label="Eliminar fila">×</button></td></tr>`;
    const inp = (t, i, k, v, extra = "") => `<input data-t="${t}" data-i="${i}" data-k="${k}" value="${esc(v)}" ${extra} />`;
    const vacia = (n, txt) => `<tr class="empty-row"><td colspan="${n}">${txt}</td></tr>`;

    $("#tablaPres tbody").innerHTML = state.pres.length ? state.pres.map((p, i) => fila("pres", i, `
      <td><select data-t="pres" data-i="${i}" data-k="empaque"><option value="">Elija…</option>${opciones(EMPAQUES, p.empaque)}</select></td>
      <td>${inp("pres", i, "contenido", p.contenido, 'type="number" min="0" step="any"')}</td>
      <td><select data-t="pres" data-i="${i}" data-k="unidad"><option value="">Elija…</option><optgroup label="Unidades de medida">${opciones(UNIDADES, p.unidad)}</optgroup><optgroup label="Unidades de empaque">${opciones(EMPAQUES, p.unidad)}</optgroup></select></td>
      <td><input type="checkbox" data-t="pres" data-i="${i}" data-k="muestra"${p.muestra ? " checked" : ""} aria-label="También como muestra gratis" /></td>`)).join("") : vacia(5, "Sin presentaciones. Ejemplo: Caja(s) · 10 · Unidad(es).");

    $("#tablaComp tbody").innerHTML = state.comp.length ? state.comp.map((p, i) => fila("comp", i, `
      <td>${inp("comp", i, "parte", p.parte)}</td><td>${inp("comp", i, "composicion", p.composicion)}</td>`)).join("") : vacia(3, "Sin partes registradas.");

    $("#tablaRefs tbody").innerHTML = state.refs.length ? state.refs.map((r, i) => fila("refs", i, `
      <td>${inp("refs", i, "familia", r.familia)}</td>
      <td>${inp("refs", i, "codigo", r.codigo)}</td>
      <td>${inp("refs", i, "descripcion", r.descripcion)}</td>
      <td><select data-t="refs" data-i="${i}" data-k="esteril"><option value="">—</option><option value="si"${r.esteril === "si" ? " selected" : ""}>Sí</option><option value="no"${r.esteril === "no" ? " selected" : ""}>No</option></select></td>
      <td>${inp("refs", i, "vida", r.vida, 'placeholder="N/A"')}</td>`)).join("") : vacia(6, "Sin referencias.");
    renderSalidas();
  }

  dataForm.addEventListener("click", (e) => {
    const b = e.target.closest("[data-del]");
    if (!b) return;
    state[b.dataset.del].splice(+b.dataset.i, 1);
    renderTablas();
    save();
  });

  $("#btnAddPres").addEventListener("click", () => { state.pres.push({ empaque: "", contenido: "", unidad: "", muestra: false }); renderTablas(); save(); });
  $("#btnAddComp").addEventListener("click", () => { state.comp.push({ parte: "", composicion: "" }); renderTablas(); save(); });
  $("#btnAddRef").addEventListener("click", () => { state.refs.push({ familia: "", codigo: "", descripcion: "", esteril: "", vida: "" }); renderTablas(); save(); });
  $("#btnPasteRefs").addEventListener("click", () => {
    const area = $("#pasteArea");
    area.hidden = !area.hidden;
    $("#btnPasteApply").hidden = area.hidden;
    if (!area.hidden) area.focus();
  });
  $("#btnPasteApply").addEventListener("click", () => {
    const area = $("#pasteArea");
    const nuevas = area.value.split(/\r?\n/).map((l) => l.split("\t").map((c) => c.trim())).filter((c) => c.some(Boolean)).map((c) => {
      if (c.length >= 3) return { familia: c[0], codigo: c[1], descripcion: c.slice(2).join(" "), esteril: "", vida: "" };
      return { familia: "", codigo: c[0] || "", descripcion: c[1] || "", esteril: "", vida: "" };
    });
    state.refs.push(...nuevas);
    area.value = "";
    area.hidden = true;
    $("#btnPasteApply").hidden = true;
    renderTablas();
    save();
    toast(`${nuevas.length} referencia(s) agregada(s)`);
  });

  /* ---------- Validaciones de coherencia ---------- */
  const hoy = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const fecha = (s) => { if (!s) return null; const d = new Date(s + "T00:00:00"); return isNaN(d) ? null : d; };
  const fmt = (d) => d.toLocaleDateString("es-CO", { year: "numeric", month: "long", day: "numeric" });
  const NA = (s) => /^\s*n\.?\s*\/?\s*a\.?\s*$/i.test(s || "");

  function validaciones() {
    const f = state.form;
    const c = ctx();
    const out = [];
    const err = (t) => out.push(["error", t]);
    const warn = (t) => out.push(["warn", t]);
    const ok = (t) => out.push(["ok", t]);
    const esRs = c.grupo === "rs";

    if (vacio(f.nombre)) err("Falta el nombre del producto.");
    if (vacio(f.generico)) warn("Falta el nombre genérico. Debe describir el producto (y va en el sticker junto al nombre).");
    if (vacio(f.marca)) warn("Falta la marca del producto.");
    if (vacio(f.titular)) err("Falta el titular del registro.");
    if (vacio(f.fabricante)) err("Falta el fabricante.");
    else if (vacio(f.fabricanteDir)) warn("Falta la ubicación del fabricante; debe coincidir con el CVL y las etiquetas.");
    if (esRs && c.modalidad === "importar" && vacio(f.importador)) err("Falta el importador (trámite de importar y vender).");
    if (!vacio(f.importador) && vacio(f.importadorDir)) warn("Falta la ubicación del importador; va en el sticker.");
    if (vacio(f.directorTecnico)) err("Falta el director técnico: el formulario debe llevar su nombre y firma (Decreto 4725, art. 18 lit. a).");
    if (esRs && vacio(f.indicaciones)) warn("Faltan las indicaciones y usos; deben venir de un documento del fabricante.");

    // Esterilidad y vida útil
    const metodo = (f.metodoEsterilizacion || "").trim();
    if (c.esteril && (vacio(metodo) || NA(metodo))) err("Marcó que hay referencias estériles: indique el método de esterilización.");
    if (!c.esteril && metodo && !NA(metodo)) warn("Indicó un método de esterilización, pero no marcó que haya referencias estériles.");
    if (c.vidaUtil && (vacio(f.vidaUtilValor) || NA(f.vidaUtilValor))) warn("Marcó que el fabricante declara vida útil, pero el campo está vacío.");

    // Referencias
    const refs = state.refs;
    if (!refs.length) (esRs || c.mod === "mod-referencias") ? warn("No hay referencias. Liste cada código con su descripción, tal como en el CVL.") : null;
    const codigos = new Map();
    refs.forEach((r, i) => {
      const nom = r.codigo ? `«${r.codigo}»` : `de la fila ${i + 1}`;
      if (vacio(r.codigo)) err(`La referencia de la fila ${i + 1} no tiene código.`);
      if (vacio(r.descripcion)) err(`La referencia ${nom} no tiene descripción.`);
      if (/x{3,}/i.test(r.codigo + " " + r.descripcion)) err(`La referencia ${nom} tiene campos con "XXXX".`);
      if (/[,;]|\s(a|al|y|hasta)\s|\.{3}|…|\*/i.test(r.codigo || "")) warn(`La referencia ${nom} parece agrupar varios códigos: declárelos uno por fila.`);
      const k = (r.codigo || "").trim().toUpperCase();
      if (k) codigos.set(k, (codigos.get(k) || 0) + 1);
      if (c.esteril && r.esteril === "si" && (vacio(r.vida) || NA(r.vida))) err(`La referencia estéril ${nom} no tiene vida útil.`);
    });
    for (const [k, n] of codigos) if (n > 1) err(`El código «${k}» está repetido ${n} veces.`);
    if (c.esteril && refs.length && refs.some((r) => !r.esteril)) warn("Marque en cada referencia si es estéril: estériles y no estériles se diferencian en el formulario (vida útil o N/A).");

    // Presentaciones
    if (esRs && !state.pres.length) warn("No hay presentaciones comerciales.");
    state.pres.forEach((p, i) => {
      if (!p.empaque || !p.unidad) err(`La presentación ${i + 1} no tiene empaque o unidad de medida.`);
      if (!(+p.contenido > 0)) err(`La presentación ${i + 1} no tiene un contenido válido.`);
    });

    // Vigencias
    if (c.grupo === "rs" ? c.modalidad === "importar" : ["mod-referencias", "mod-fabricante"].includes(c.mod)) {
      const exp = fecha(f.cvlExpedicion);
      const vig = fecha(f.cvlVigencia);
      if (!exp && !vig) warn("Registre la fecha de expedición del CVL para verificar su vigencia.");
      else {
        let vence = vig;
        if (!vence) { vence = new Date(exp); vence.setFullYear(vence.getFullYear() + 1); }
        const dias = Math.round((vence - hoy()) / 864e5);
        const base = vig ? "según su vigencia declarada" : "sin vigencia declarada: 1 año desde su expedición";
        if (dias < 0) err(`El CVL venció el ${fmt(vence)} (${base}).`);
        else if (dias <= 90) warn(`El CVL vence el ${fmt(vence)}, en ${dias} días (${base}).`);
        else ok(`CVL vigente hasta el ${fmt(vence)} (${base}).`);
      }
    }
    const ccaa = fecha(f.ccaaVigencia);
    if (esRs && c.modalidad === "importar" && vacio(f.ccaaNumero)) warn("Indique el número o radicado del CCAA del importador.");
    if (ccaa) {
      const dias = Math.round((ccaa - hoy()) / 864e5);
      if (dias < 0) err(`El CCAA / BPM venció el ${fmt(ccaa)}.`);
      else if (dias <= 90) warn(`El CCAA / BPM vence el ${fmt(ccaa)}, en ${dias} días.`);
      else ok(`CCAA / BPM vigente hasta el ${fmt(ccaa)}.`);
    }

    if (vacio(f.notifCorreo)) warn("Sin correo de notificación electrónica.");
    if (!out.some(([n]) => n !== "ok")) ok("Sin inconsistencias en los datos registrados.");
    return out;
  }

  /* ---------- Salidas ---------- */
  function textoPres(p) {
    return `${p.empaque || "?"} x ${p.contenido || "?"} ${p.unidad || "?"}${p.muestra ? " (también muestra gratis)" : ""}`;
  }

  function resumen() {
    const f = state.form;
    const c = ctx();
    const t = tramiteActual();
    const L = [];
    const v = (s) => (vacio(s) ? "—" : String(s).trim());
    L.push(`TRÁMITE: ${nombreTramite(t)}`);
    L.push(`HOJA DEL FORMULARIO: ${hojaFormulario()}`);
    if (c.grupo === "rs") L.push(`CLASIFICACIÓN: ${c.clase}    MODALIDAD: ${c.modalidad === "importar" ? "IMPORTAR Y VENDER" : "FABRICAR Y VENDER"}`);
    L.push("", "1. ROLES");
    L.push(`Titular: ${v(f.titular)} · ${v(f.titularDir)}`);
    L.push(`Fabricante: ${v(f.fabricante)} · ${v(f.fabricanteDir)}`);
    L.push(`Importador: ${v(f.importador)} · ${v(f.importadorDir)}`);
    L.push(`Almacenador – acondicionador: ${v(f.acondicionador)} · ${v(f.acondicionadorDir)}`);
    L.push("", "2. PRODUCTO");
    L.push(`Nombre del producto: ${v(f.nombre)}`);
    L.push(`Nombre genérico: ${v(f.generico)}`);
    L.push(`Marca: ${v(f.marca)}`);
    L.push(`Vida útil: ${c.vidaUtil || !vacio(f.vidaUtilValor) && !NA(f.vidaUtilValor) ? "SÍ · " + v(f.vidaUtilValor) : "NO"}`);
    L.push(`Estéril: ${c.esteril ? "SÍ · Método: " + v(f.metodoEsterilizacion) : "NO"}`);
    L.push(`Indicaciones y usos: ${v(f.indicaciones)}`);
    L.push(`Advertencias, contraindicaciones y precauciones: ${v(f.advertencias)}`);
    L.push("", "PRESENTACIÓN COMERCIAL");
    state.pres.length ? state.pres.forEach((p) => L.push(`- ${textoPres(p)}`)) : L.push("—");
    L.push("", "COMPONENTES Y COMPOSICIÓN");
    state.comp.length ? state.comp.forEach((p) => L.push(`- ${v(p.parte)}: ${v(p.composicion)}`)) : L.push("—");
    L.push("", `REFERENCIAS (${state.refs.length})`);
    state.refs.length ? state.refs.forEach((r) => L.push(`- ${r.familia ? r.familia + " | " : ""}${v(r.codigo)} | ${v(r.descripcion)}${c.esteril ? ` | Estéril: ${r.esteril === "si" ? "Sí" : r.esteril === "no" ? "No" : "—"} | Vida útil: ${v(r.vida) === "—" ? "N/A" : v(r.vida)}` : ""}`)) : L.push("—");
    if (!vacio(f.observaciones)) L.push("", `OBSERVACIONES: ${f.observaciones.trim()}`);
    L.push("", "FIRMAS");
    L.push(`Director técnico: ${v(f.directorTecnico)}`);
    L.push(`Representante legal o apoderado: ${v(f.firmante)}`);
    L.push("", "NOTIFICACIÓN ELECTRÓNICA");
    L.push(`Correo: ${v(f.notifCorreo)} · Teléfono: ${v(f.notifTelefono)} · Dirección: ${v(f.notifDireccion)}`);
    return L.join("\n");
  }

  function stickerDatos(ref) {
    const f = state.form;
    const c = ctx();
    const nombre = [f.nombre, f.generico].filter((s) => !vacio(s)).map((s) => s.trim()).join(" / ");
    const numero = (f.numeroRegistro || "").trim();
    const lineas = [
      ["Producto", nombre],
      ["Marca", f.marca],
      ["Modelo / referencia", ref ? [ref.codigo, ref.descripcion].filter((s) => !vacio(s)).join(" — ") : ""],
      ["Importado por", f.importador],
      ["Dirección", f.importadorDir],
    ];
    const numLabel = c.permiso ? "Permiso de Comercialización No." : "Registro Sanitario No.";
    const numValor = numero || "INVIMA ____________";
    return { lineas, numLabel, numValor, nombre };
  }

  function renderSticker() {
    const refs = state.refs;
    const idx = Math.min(state.ui.stickerRef || 0, Math.max(refs.length - 1, 0));
    const d = stickerDatos(refs[idx]);
    const sel = refs.length > 1 ? `<label class="field" style="margin-bottom:12px"><span>Referencia</span><select id="stickerRef">${refs.map((r, i) => `<option value="${i}"${i === idx ? " selected" : ""}>${esc(r.codigo || "Fila " + (i + 1))}</option>`).join("")}</select></label>` : "";
    const val = (s) => (vacio(s) ? '<span class="s-empty">sin diligenciar</span>' : esc(s));
    $("#sticker").innerHTML = `
      <p class="s-name">${val(d.nombre)}</p>
      ${d.lineas.slice(1).map(([k, v]) => `<p><strong>${k}:</strong> ${val(v)}</p>`).join("")}
      <p><strong>${d.numLabel}</strong> ${esc(d.numValor)}</p>`;
    $("#stickerSel")?.remove();
    if (sel) $("#stickerChecks").insertAdjacentHTML("beforebegin", `<div id="stickerSel">${sel}</div>`);

    const c = ctx();
    const checks = [];
    checks.push(vacio(state.form.generico) ? ["warn", "Agregue el nombre genérico: el sticker lleva nombre del producto / nombre genérico."] : ["ok", "Nombre completo: producto / genérico."]);
    if (vacio(state.form.marca)) checks.push(["warn", "Diligencie la marca."]);
    if (vacio(state.form.importador) || vacio(state.form.importadorDir)) checks.push(["error", "Faltan el nombre o la dirección del importador."]);
    checks.push(["ok", c.permiso ? "Encabezado de Permiso de Comercialización (equipo biomédico IIb/III); no dice \"Registro Sanitario\"." : "Encabezado de Registro Sanitario."]);
    checks.push(["ok", "Sin \"Fabricado por\": ese dato va en la etiqueta de fábrica."]);
    checks.push(["ok", "Solo el número de registro o permiso puede quedar en blanco en un trámite nuevo."]);
    $("#stickerChecks").innerHTML = checks.map(([n, t]) => `<li class="${n}">${esc(t)}</li>`).join("");
  }

  document.addEventListener("change", (e) => {
    if (e.target.id === "stickerRef") { state.ui.stickerRef = +e.target.value; renderSticker(); save(); }
  });

  function textoSticker(ref) {
    const d = stickerDatos(ref);
    return [d.nombre, ...d.lineas.slice(1).map(([k, v]) => `${k}: ${(v || "").trim()}`), `${d.numLabel} ${d.numValor}`].join("\n");
  }

  function renderSalidas() {
    const val = validaciones();
    $("#validaciones").innerHTML = val.map(([n, t]) => `<li class="${n}">${esc(t)}</li>`).join("");
    $("#resumen").textContent = resumen();
    renderSticker();
  }

  $("#btnCopyResumen").addEventListener("click", () => copiar(resumen(), "Resumen copiado"));
  $("#btnCopyRefs").addEventListener("click", () => {
    if (!state.refs.length) return toast("No hay referencias");
    copiar(state.refs.map((r) => [r.familia, r.codigo, r.descripcion].map((s) => (s || "").replace(/\t|\r?\n/g, " ")).join("\t")).join("\n"), "Referencias copiadas: péguelas en el Excel (Familia · Código · Descripción)");
  });
  $("#btnCsvRefs").addEventListener("click", () => {
    const filas = [["Familia", "Código, modelo o referencia", "Descripción", "Estéril", "Vida útil"], ...state.refs.map((r) => [r.familia, r.codigo, r.descripcion, r.esteril === "si" ? "Sí" : r.esteril === "no" ? "No" : "", r.vida || "N/A"])];
    descargar("referencias.csv", csv(filas), "text/csv");
  });
  $("#btnCsvPres").addEventListener("click", () => {
    const filas = [["Empaque", "Contenido", "Unidad de medida", "Muestra gratis"], ...state.pres.map((p) => [p.empaque, p.contenido, p.unidad, p.muestra ? "Sí" : ""])];
    descargar("presentaciones.csv", csv(filas), "text/csv");
  });
  $("#btnCopySticker").addEventListener("click", () => {
    const refs = state.refs;
    copiar(textoSticker(refs[Math.min(state.ui.stickerRef || 0, Math.max(refs.length - 1, 0))]), "Texto del sticker copiado");
  });

  /* ---------- Caso: ejemplo, guardar, abrir, borrar ---------- */
  $("#btnEjemplo").addEventListener("click", () => {
    if (!confirm("Esto reemplaza los datos del formulario por un ejemplo con empresas y productos ficticios. ¿Continuar?")) return;
    state.config = { ...state.config, grupo: "rs", solicitud: "nuevo", producto: "eb", clase: "IIb", modalidad: "importar", esteril: false, vidaUtil: false, implantable: false, contacto: true };
    state.form = {
      titular: "Ficticia Medical Systems GmbH", titularDir: "Calle Ejemplo 1, Ciudad Ficticia, Alemania",
      fabricante: "Ficticia Medical Systems GmbH", fabricanteDir: "Calle Ejemplo 1, Ciudad Ficticia, Alemania",
      importador: "Equipos Demo Andinos S.A.S.", importadorDir: "Carrera 00 # 00-00, Bogotá D.C.",
      acondicionador: "Equipos Demo Andinos S.A.S.", acondicionadorDir: "Carrera 00 # 00-00, Bogotá D.C.",
      directorTecnico: "Director técnico de ejemplo", firmante: "Representante legal de ejemplo",
      nombre: "Monitor de signos vitales DEMOVITA", generico: "Monitor multiparámetro de signos vitales", marca: "DEMOVITA",
      vidaUtilValor: "N/A", metodoEsterilizacion: "N/A",
      indicaciones: "(Copie aquí las indicaciones tal como las declara el manual del fabricante.)",
      advertencias: "(Copie aquí las advertencias y contraindicaciones del manual del fabricante.)",
      observaciones: "", cvlExpedicion: "", cvlVigencia: "", ccaaNumero: "", ccaaVigencia: "", numeroRegistro: "",
      notifCorreo: state.form.notifCorreo || "", notifTelefono: state.form.notifTelefono || "", notifDireccion: state.form.notifDireccion || "",
    };
    state.pres = [{ empaque: "Caja(s)", contenido: "1", unidad: "Unidad(es)", muestra: false }];
    state.comp = [{ parte: "Unidad principal", composicion: "(según el manual del fabricante)" }, { parte: "Sensor de SpO2 (accesorio en contacto con el paciente)", composicion: "(según el manual del fabricante)" }];
    state.refs = [
      { familia: "", codigo: "DV-100", descripcion: "Monitor de signos vitales, pantalla de 10 pulgadas, ECG, SpO2 y PNI", esteril: "", vida: "" },
      { familia: "", codigo: "DV-120", descripcion: "Monitor de signos vitales, pantalla de 12 pulgadas, ECG, SpO2, PNI y temperatura", esteril: "", vida: "" },
    ];
    pintarConfig();
    pintarForm();
    renderTodo();
    save();
    toast("Ejemplo ficticio cargado");
  });

  $("#btnBorrar").addEventListener("click", () => {
    if (!confirm("¿Borrar todos los datos del formulario (roles, producto, presentaciones, referencias)? Los datos de notificación se conservan.")) return;
    const { notifCorreo = "", notifTelefono = "", notifDireccion = "" } = state.form;
    state.form = { notifCorreo, notifTelefono, notifDireccion };
    state.pres = []; state.comp = []; state.refs = []; state.ui.stickerRef = 0;
    pintarForm();
    save();
  });

  $("#btnExportJson").addEventListener("click", () => {
    const nombre = (state.form.nombre || "caso").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "caso";
    descargar(`tramite-${nombre}.json`, JSON.stringify({ app: "invima-tramites", version: 1, ...state }, null, 2), "application/json");
  });

  $("#fileImport").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.app !== "invima-tramites") throw new Error("formato");
      state = mergeState(data);
      pintarConfig();
      pintarForm();
      renderTodo();
      save();
      toast("Caso cargado");
    } catch (err) {
      toast("No se pudo abrir: el archivo no es un caso de esta herramienta");
    }
  });

  /* ---------- Pestañas ---------- */
  function mostrarTab(id) {
    state.ui.tab = id;
    $$(".tab").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === id)));
    $$(".panel").forEach((p) => (p.hidden = p.id !== "panel-" + id));
    save();
  }
  $$(".tab").forEach((b) => b.addEventListener("click", () => mostrarTab(b.dataset.tab)));

  /* ---------- Plazos y tarifas ---------- */
  function renderInfo() {
    $("#plazos").innerHTML = PLAZOS.map((p) => `<li>${esc(p)}</li>`).join("");
    $("#tarifas tbody").innerHTML = TARIFAS.map((t) => `<tr><td>${esc(t.tipo)}</td><td><code>${esc(t.codigo)}</code></td><td><code>${esc(t.excepcion)}</code></td></tr>`).join("");
  }

  /* ---------- Render general ---------- */
  function renderTodo() {
    const t = tramiteActual();
    $("#tramiteEyebrow").textContent = t.grupo === "mod" ? "Modificación" : (state.config.producto === "eb" ? "Equipo biomédico" : "Dispositivo médico");
    $("#tramiteTitulo").textContent = nombreTramite(t);
    $("#tramiteFuente").textContent = `Lista de chequeo oficial: ${t.archivo} · Hoja del formulario: ${hojaFormulario()}`;
    $("#hojaFormulario").textContent = hojaFormulario();
    const aviso = $("#tramiteAviso");
    aviso.hidden = !t.aviso;
    aviso.textContent = t.aviso || "";
    renderChecklist();
    renderSalidas();
  }

  /* ---------- Utilidades ---------- */
  function csv(filas) {
    return "﻿" + filas.map((f) => f.map((c) => {
      const s = String(c ?? "");
      return /[";\n\r,]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    }).join(";")).join("\r\n");
  }

  function descargar(nombre, contenido, tipo) {
    const url = URL.createObjectURL(new Blob([contenido], { type: tipo + ";charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: nombre });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function copiar(texto, msg) {
    try {
      await navigator.clipboard.writeText(texto);
    } catch (e) {
      const ta = Object.assign(document.createElement("textarea"), { value: texto });
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    toast(msg);
  }

  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  /* ---------- Tema ---------- */
  $("#themeToggle").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("themeChoice", next); } catch (e) {}
  });

  /* ---------- Datos de notificación desde config.local.json (opcional, no se sube) ---------- */
  async function cargarConfigLocal() {
    // Solo en un servidor local: en la versión publicada ese archivo no existe
    if (!["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) return;
    try {
      const r = await fetch("config.local.json", { cache: "no-store" });
      if (!r.ok) return;
      const cfg = await r.json();
      const n = cfg.notificacion || {};
      const mapa = { notifCorreo: n.correo, notifTelefono: n.telefono, notifDireccion: n.direccion };
      let cambio = false;
      for (const [k, v] of Object.entries(mapa)) if (v && vacio(state.form[k])) { state.form[k] = v; cambio = true; }
      if (cambio) { pintarForm(); save(); }
    } catch (e) { /* sin configuración local */ }
  }

  /* ---------- Inicio ---------- */
  pintarConfig();
  pintarForm();
  renderInfo();
  renderTodo();
  mostrarTab(state.ui.tab);
  cargarConfigLocal();
})();
