// Mail → factura / pago / nada. Funciones puras: no tocan la red ni la base.
import { empresa } from "./catalogo.js";

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const PALABRAS_MONTO = /(total a pagar|importe(?: a pagar)?|monto(?: a pagar)?|saldo(?: a pagar)?|total|pagaste|pago de|cuota)/i;
const ES_PAGO = /(pago (fue )?(exitoso|acreditado|recibido|realizado|aprobado)|recibimos tu pago|pagaste|d[eé]bito (realizado|efectuado)|gracias por tu pago|comprobante de pago)/i;

function numero(txt) {
  let s = txt.replace(/\s/g, "");
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");          // 1.234,56
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");          // 12.500
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : null;
}

/** Primer monto que acompaña a una palabra clave; si no hay, el primer "$ n" del texto. */
export function monto(texto) {
  const t = texto || "";
  const cerca = new RegExp(PALABRAS_MONTO.source + "[^$\\d]{0,40}\\$\\s?([\\d.,]+\\d)", "i").exec(t);
  const suelto = /\$\s?([\d.,]+\d)/.exec(t);
  const m = cerca ? cerca[2] : suelto ? suelto[1] : null;
  return m ? numero(m) : null;
}

const iso = (a, m, d) => `${a}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

function conAnio(d, m, a, hoy) {
  if (a) return iso(a < 100 ? 2000 + a : a, m, d);
  const h = new Date(hoy + "T12:00");
  let anio = h.getFullYear();
  const f = new Date(iso(anio, m, d) + "T12:00");
  if ((h - f) / 864e5 > 60) anio += 1;                       // "05/01" leído en diciembre → enero que viene
  return iso(anio, m, d);
}

/** Fecha de vencimiento ("vence el 15/12", "vencimiento: 15-12-26", "vence el 15 de diciembre") → "AAAA-MM-DD". */
export function vencimiento(texto, hoy) {
  const t = texto || "";
  const num = /venc\w*[^0-9]{0,30}?(\d{1,2})[\/\-.](\d{1,2})(?:[\/\-.](\d{2,4}))?/i.exec(t);
  if (num) {
    const [d, m, a] = [+num[1], +num[2], num[3] ? +num[3] : null];
    if (d >= 1 && d <= 31 && m >= 1 && m <= 12) return conAnio(d, m, a, hoy);
  }
  const pal = new RegExp(`venc\\w*[^0-9]{0,30}?(\\d{1,2}) de (${MESES.join("|")})(?: de (\\d{4}))?`, "i").exec(t);
  if (pal) return conAnio(+pal[1], MESES.indexOf(pal[2].toLowerCase()) + 1, pal[3] ? +pal[3] : null, hoy);
  return null;
}

const dominioDe = de => ((/@([\w.-]+)/.exec(de || "") || [])[1] || "").toLowerCase();
const direccionDe = de => ((/[\w.+-]+@[\w.-]+/.exec(de || "") || [])[0] || "").toLowerCase();
const coincide = (dom, d) => dom === d || dom.endsWith("." + d);
const normal = s => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** De quién es el mail: la cuenta cuya empresa manda desde ese dominio, o la "Otra" con ese remitente. */
function cuentaDelMail(de, cuentas) {
  const dom = dominioDe(de), dir = direccionDe(de);
  for (const c of cuentas) {
    if (c.remitente && normal(c.remitente) === dir) return c;
    const emp = c.empresaId && empresa(c.empresaId);
    if (emp && !emp.soloPagos && emp.dominios.some(d => coincide(dom, d))) return c;
  }
  return null;
}

/** Pago hecho con Mercado Pago: busca a qué cuenta elegida se le pagó por el nombre. */
function pagoMercadoPago(m, cuentas, hoy) {
  const texto = `${m.asunto}\n${m.texto}`;
  if (!ES_PAGO.test(texto)) return null;
  const t = normal(texto);
  const c = cuentas.find(c => {
    const nombres = [c.nombre, c.empresaId && empresa(c.empresaId)?.nombre].filter(Boolean).map(normal);
    return nombres.some(n => n.length >= 3 && t.includes(n.split(" (")[0]));
  });
  const valor = monto(texto);
  if (!c || valor == null) return null;
  return { tipo: "pago", cuentaId: c.id, monto: valor, fecha: m.fecha || hoy, medio: "Mercado Pago" };
}

// Mails de empresas conocidas que NO son facturas ni pagos (vistos en mails reales, 04/12/2026).
const NO_SON_FACTURAS = [
  /c[oó]digo (?:para|de) (?:iniciar|ingres|acceso|verificaci)/i,   // códigos de login
  /adheriste .*d[eé]bito autom[aá]tico/i,                          // confirmación de adhesión al débito
  /^c[oó]mo (?:abonar|pagar)/i,                                    // instructivos y publicidad
];
const RECORDATORIO = /se encuentra vencida|desestim[aá] este/i;   // "tu última factura está vencida"

export function noEsFactura(m) {
  const asunto = (m.asunto || "").trim();
  return NO_SON_FACTURAS.some(r => r.test(asunto)) || (/aviso de vencimiento/i.test(asunto) && RECORDATORIO.test(m.texto || ""));
}

/** Un mail → {tipo:"factura", cuentaId, monto, venc} | {tipo:"pago", cuentaId, monto, fecha, medio} | null */
export function leer(m, cuentas, hoy) {
  if (noEsFactura(m)) return null;
  const dom = dominioDe(m.de);
  if (["mercadopago.com", "mercadolibre.com"].some(d => coincide(dom, d))) return pagoMercadoPago(m, cuentas, hoy);
  const c = cuentaDelMail(m.de, cuentas);
  if (!c) return null;
  const texto = `${m.asunto}\n${m.texto}`;
  const valor = monto(texto);
  if (ES_PAGO.test(texto)) {
    return valor == null ? null : { tipo: "pago", cuentaId: c.id, monto: valor, fecha: m.fecha || hoy, medio: "Aviso de la empresa" };
  }
  if (valor == null) return null;
  return { tipo: "factura", cuentaId: c.id, monto: valor, venc: vencimiento(texto, hoy) };
}

/** Búsqueda de Gmail para las cuentas elegidas (solo esos remitentes, nunca todo el correo). */
export function busqueda(cuentas, dias) {
  const froms = new Set(["mercadopago.com"]);
  for (const c of cuentas) {
    if (c.remitente) froms.add(c.remitente);
    const emp = c.empresaId && empresa(c.empresaId);
    if (emp) emp.dominios.forEach(d => froms.add(d));
  }
  return `from:(${[...froms].join(" OR ")}) newer_than:${dias}d`;
}
