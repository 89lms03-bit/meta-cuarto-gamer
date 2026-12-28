/**
 * Recibe los registros de la app y los escribe en esta hoja de cálculo.
 * @OnlyCurrentDoc
 */
const ZONA = "America/Bogota";

function doGet() {
  return ContentService.createTextOutput("Este servicio solo recibe datos de la app.");
}

function doPost(e) {
  let p;
  try { p = JSON.parse(e.postData.contents); } catch (x) { return responder({error: "formato"}); }
  const clave = String(hoja("Resumen").getRange("B9").getDisplayValue()).trim(); // La escribe el dueño en la hoja.
  if (!p || !clave || String(p.clave).trim() !== clave) return responder({error: "clave"});
  const cerrojo = LockService.getScriptLock();
  if (!cerrojo.tryLock(20000)) return responder({error: "ocupado"});
  try {
    const antes = leerDatos();
    const datos = {items: unir(antes.items, limpiarItems(p.items)), ahorros: unir(antes.ahorros, limpiarAhorros(p.ahorros))};
    if (datos.items.length + datos.ahorros.length > 3000) return responder({error: "limite"});
    if (JSON.stringify(datos) !== JSON.stringify(antes)) { guardarDatos(datos); mostrar(datos, new Date()); }
    if (/^https:\/\/89lms03-bit\.github\.io\/meta-cuarto-gamer\/#c=[\w.-]+$/.test(p.enlace || "")) {
      const celda = hoja("Resumen").getRange("B10");
      if (celda.getValue() !== p.enlace) celda.setValue(p.enlace);
    }
    SpreadsheetApp.flush();
    return responder({ok: true, items: datos.items, ahorros: datos.ahorros});
  } finally { cerrojo.releaseLock(); }
}

/** Prueba manual: envía las sugerencias iniciales con la clave de la hoja, sin cambiar datos reales. */
function probar() {
  const clave = hoja("Resumen").getRange("B9").getDisplayValue();
  const items = [["pc", "PC gamer", "gamer"], ["pantalla", "Pantalla", "gamer"], ["padmouse", "Pad mouse", "gamer"], ["silla", "Silla", "gamer"], ["cama", "Cama", "cuarto"], ["armario", "Armario", "cuarto"]]
    .map(s => ({id: s[0], nombre: s[1], grupo: s[2], precio: 0, mod: 0}));
  const enviar = c => doPost({postData: {contents: JSON.stringify({clave: c, items: items, ahorros: []})}}).getContent();
  console.log("Con clave equivocada: " + enviar(clave + "x"));
  console.log("Con la clave de la hoja: " + enviar(clave));
}

/** Se ejecuta una vez a mano, para dar permiso y armar las pestañas. */
function preparar() {
  const libro = SpreadsheetApp.getActive();
  libro.setSpreadsheetLocale("es_CO");
  libro.setSpreadsheetTimeZone(ZONA);
  mostrar(leerDatos(), null);
  const c = hoja("Resumen").getRange("B9");
  c.setNumberFormat("@").setHorizontalAlignment("left").setBackground("#FFF6D6").setBorder(true, true, true, true, false, false, "#FFC83D", SpreadsheetApp.BorderStyle.SOLID);
  ["Hoja 1", "Sheet1", "Hoja1"].forEach(n => { const h = libro.getSheetByName(n); if (h) libro.deleteSheet(h); });
  libro.setActiveSheet(hoja("Resumen"));
}

function responder(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function hoja(nombre) { const l = SpreadsheetApp.getActive(); return l.getSheetByName(nombre) || l.insertSheet(nombre); }

// --- Datos: un registro por fila en la pestaña oculta. Gana siempre el cambio más reciente. ---
function unir(a, b) {
  const m = new Map(a.map(r => [r.id, r]));
  b.forEach(r => { const v = m.get(r.id); if (!v || r.mod > v.mod) m.set(r.id, r); });
  return Array.from(m.values());
}
function base(r) { return r && /^[a-z0-9]{1,24}$/.test(r.id) && Number.isFinite(r.mod); }
function plata(v) { return Number.isFinite(v) && v > 0 ? Math.min(Math.round(v), 9999999999) : 0; }
function limpiarItems(l) {
  return (Array.isArray(l) ? l : []).filter(r => base(r) && r.nombre).map(r => ({id: r.id, nombre: String(r.nombre).slice(0, 80),
    grupo: r.grupo === "cuarto" ? "cuarto" : "gamer", precio: plata(r.precio), comprado: r.comprado === true, borrado: r.borrado === true, mod: r.mod}));
}
function limpiarAhorros(l) {
  return (Array.isArray(l) ? l : []).filter(r => base(r) && plata(r.monto) && /^\d{4}-\d\d-\d\d$/.test(r.fecha)).map(r => ({id: r.id, monto: plata(r.monto),
    fecha: r.fecha, nota: String(r.nota || "").slice(0, 80), creado: Number.isFinite(r.creado) ? r.creado : r.mod, borrado: r.borrado === true, mod: r.mod}));
}
function leerDatos() {
  const h = SpreadsheetApp.getActive().getSheetByName("_datos"), d = {items: [], ahorros: []};
  if (!h || !h.getLastRow()) return d;
  h.getRange(1, 1, h.getLastRow(), 2).getValues().forEach(f => { if (d[f[0]]) d[f[0]].push(JSON.parse(f[1])); });
  return d;
}
function guardarDatos(d) {
  const h = hoja("_datos");
  const filas = d.items.map(r => ["items", JSON.stringify(r)]).concat(d.ahorros.map(r => ["ahorros", JSON.stringify(r)]));
  if (filas.length) h.getRange(1, 1, filas.length, 2).setValues(filas); // Nunca hay menos filas que antes.
  h.hideSheet();
}

// --- Pestañas para leer ---
function texto(t) { return /^[=+\-@']/.test(t) ? "'" + t : t; } // Que un nombre no se convierta en fórmula.
function tabla(nombre, titulos, filas, anchos, formatos) {
  const h = hoja(nombre);
  h.getRange(2, 1, h.getMaxRows() - 1, titulos.length).clearContent();
  h.getRange(1, 1, 1, titulos.length).setValues([titulos]).setFontWeight("bold").setBackground("#2338A0").setFontColor("#FFFFFF");
  h.setFrozenRows(1);
  anchos.forEach((a, i) => h.setColumnWidth(i + 1, a));
  formatos.forEach((f, i) => { if (f) { h.getRange(2, i + 1, h.getMaxRows() - 1).setNumberFormat(f); h.getRange(1, i + 1).setHorizontalAlignment("right"); } });
  if (filas.length > h.getMaxRows() - 1) h.insertRowsAfter(h.getMaxRows(), filas.length);
  if (filas.length) h.getRange(2, 1, filas.length, titulos.length).setValues(filas);
}
function mostrar(d, ahora) {
  const r = hoja("Resumen");
  const items = d.items.filter(i => !i.borrado), ahorros = d.ahorros.filter(a => !a.borrado);
  tabla("Lo que necesita", ["Lista", "Qué necesita", "Cuánto vale", "Estado", "Último cambio"],
    items.sort((a, b) => a.grupo < b.grupo ? 1 : a.grupo > b.grupo ? -1 : 0).map(i => [i.grupo === "cuarto" ? "Habitación" : "PC gamer", texto(i.nombre), i.precio || "",
      i.comprado ? "Comprado" : i.precio ? "Pendiente" : "Falta el precio", i.mod ? new Date(i.mod) : ""]),
    [120, 260, 130, 130, 160], [null, null, '"$"#,##0', null, "dd/mm/yyyy hh:mm"]);
  tabla("Ahorros", ["Fecha del ahorro", "Cuánto guardó", "De dónde salió", "Registrado el"],
    ahorros.sort((a, b) => a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0).map(a => [Utilities.parseDate(a.fecha, ZONA, "yyyy-MM-dd"), a.monto, texto(a.nota), new Date(a.creado)]),
    [140, 140, 260, 160], ["dd/mm/yyyy", '"$"#,##0', null, "dd/mm/yyyy hh:mm"]);

  const N = "'Lo que necesita'!";
  r.getRange("A1").setValue("Meta: mi cuarto y mi PC gamer").setFontSize(16).setFontWeight("bold");
  r.getRange("A2:A10").setValues([["Todo lo que necesita"], ["Ahorrado hasta hoy"], ["Le falta"], ["Avance"], ["Gastado en compras"], ["Disponible"], ["Última actualización"], ["Clave de la app (escríbela aquí)"], ["Enlace para conectar un equipo"]]);
  r.getRange("B2").setFormula("=SUM(" + N + "C2:C)");
  r.getRange("B3").setFormula("=SUM(Ahorros!B2:B)");
  r.getRange("B4").setFormula("=(B2-B3)*(B2>B3)");
  r.getRange("B5").setFormula("=IFERROR(B3/B2)");
  r.getRange("B6").setFormula("=SUMPRODUCT(" + N + "C2:C*(" + N + 'D2:D="Comprado"))');
  r.getRange("B7").setFormula("=B3-B6");
  if (ahora) r.getRange("B8").setValue(ahora);
  r.getRange("B2:B4").setNumberFormat('"$"#,##0'); r.getRange("B5").setNumberFormat("0%"); r.getRange("B6:B7").setNumberFormat('"$"#,##0');
  r.getRange("B8").setNumberFormat("dd/mm/yyyy hh:mm");
  r.getRange("A4:B4").setFontWeight("bold").setBackground("#FFE08F");
  r.getRange("B2:B8").setHorizontalAlignment("right");
  r.getRange("B10").setWrap(true);
  r.getRange("A11").setValue("Con el enlace y la clave se pueden ver y cambiar los registros: compártelos solo en familia.").setFontColor("#535C87");
  r.getRange("A12").setValue("Esta hoja es para consultar. Los cambios se hacen en la app; lo que se escriba aquí se reemplaza, menos la clave.").setFontColor("#535C87");
  r.setColumnWidth(1, 240); r.setColumnWidth(2, 340);
}
