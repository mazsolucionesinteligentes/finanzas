// Ayudas para armar pantallas sin innerHTML (todo texto entra como texto, nunca como HTML).

export function h(tag, attrs = {}, ...hijos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else if (k === "style") for (const [p, val] of Object.entries(v)) el.style.setProperty(p, val);
    else if (v === true) el.setAttribute(k, "");
    else el.setAttribute(k, v);
  }
  for (const c of hijos.flat(Infinity)) if (c != null && c !== false) el.append(c instanceof Node ? c : String(c));
  return el;
}

const svgNS = "http://www.w3.org/2000/svg";
export function s(tag, attrs = {}, ...hijos) {
  const el = document.createElementNS(svgNS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v);
  for (const c of hijos.flat(Infinity)) if (c != null && c !== false) el.append(c instanceof Node ? c : String(c));
  return el;
}

const fmt = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
export const plata = n => (n == null ? "sin monto" : fmt.format(n));

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
export const nombreMes = periodo => { const [a, m] = periodo.split("-").map(Number); return `${MESES[m - 1]} ${a}`; };
export const fechaCorta = iso => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}` : "");
export const hoyISO = () => new Date().toLocaleDateString("sv");

/** "1.234,50" o "1234.5" o "$ 12.000" → número */
export function leerMonto(txt) {
  let t = String(txt || "").replace(/[^\d.,]/g, "");
  if (!t) return null;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  const n = parseFloat(t);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}

export const id = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));

// Hoja de abajo (dialog) y aviso flotante
const hoja = () => document.getElementById("hoja");
export function abrirHoja(...contenido) {
  const d = hoja();
  d.replaceChildren(h("button", { class: "cerrar", "aria-label": "Cerrar", onclick: cerrarHoja }, "×"),
    ...contenido.flat(Infinity).filter(x => x != null && x !== false));
  if (!d.open) d.showModal();
  d.onclick = e => { if (e.target === d) cerrarHoja(); };          // tocar afuera cierra
}
export const cerrarHoja = () => hoja().open && hoja().close();

let timer;
export function aviso(texto, tipo = "") {
  const a = document.getElementById("aviso");
  a.textContent = texto; a.className = "toast " + tipo; a.hidden = false;
  clearTimeout(timer); timer = setTimeout(() => (a.hidden = true), 3800);
}

/** Confirmación propia (sin confirm() del navegador). */
export function preguntar(titulo, texto, si = "Sí", peligro = false) {
  return new Promise(ok => {
    const fin = v => { cerrarHoja(); ok(v); };
    abrirHoja(h("h2", {}, titulo), h("p", { class: "sub" }, texto),
      h("div", { class: "botones" },
        h("button", { class: "btn" + (peligro ? " peligro" : " prim"), onclick: () => fin(true) }, si),
        h("button", { class: "btn sec", onclick: () => fin(false) }, "Cancelar")));
    hoja().addEventListener("close", () => ok(false), { once: true });
  });
}
