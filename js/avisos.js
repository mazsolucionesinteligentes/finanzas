// Avisos de vencimientos. Funciones puras: no tocan la red, la base ni el navegador.
// La app no tiene servidor (los datos no salen del aparato), así que con la app cerrada avisa el calendario del celu.

const dias = (a, b) => Math.round((new Date(b + "T12:00") - new Date(a + "T12:00")) / 864e5);
const plata = n => (n == null ? "sin monto" : "$ " + Math.round(n).toLocaleString("es-AR"));
const corta = iso => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
const aPagar = c => !c.pagado && !c.debito && c.venc;

/** Lo que vence en los próximos `n` días y falta pagar (sin débitos automáticos). null si no hay nada. */
export function semana(lista, hoy, n = 7) {
  const cuentas = lista.filter(c => aPagar(c) && dias(hoy, c.venc) >= 0 && dias(hoy, c.venc) <= n)
    .sort((a, b) => a.venc.localeCompare(b.venc));
  if (!cuentas.length) return null;
  return { cuentas, total: cuentas.reduce((s, c) => s + (c.monto || 0), 0) };
}

/** Notificación del día (una sola vez por día): {titulo, texto} o null. `ultimo` = fecha del último aviso dado. */
export function avisoDelDia(lista, hoy, ultimo) {
  if (ultimo === hoy) return null;
  const s = semana(lista, hoy);
  if (!s) return null;
  const k = s.cuentas.length;
  return {
    titulo: `Esta semana vence${k > 1 ? "n" : ""} ${k} cuenta${k > 1 ? "s" : ""} · ${plata(s.total)}`,
    texto: s.cuentas.map(c => `${c.nombre} ${corta(c.venc)} ${plata(c.monto)}`).join(" · "),
  };
}

const esc = s => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const sello = isoUTC => isoUTC.replace(/[-:]/g, "").replace(/\.\d+/, "").slice(0, 15) + "Z";

/** Archivo .ics con un evento por vencimiento sin pagar (09:00 hora local), con aviso 3 días antes y el mismo día.
 *  El UID es fijo por cuenta y mes: si se vuelve a importar, los calendarios actualizan en vez de duplicar. */
export function calendario(lista, ahoraUTC = new Date().toISOString()) {
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//MAZ//Finanzas//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "X-WR-CALNAME:Vencimientos (Finanzas)"];
  for (const c of lista.filter(aPagar)) {
    const f = c.venc.replace(/-/g, "");
    const titulo = `Vence ${c.nombre} (${plata(c.monto)})`;
    L.push("BEGIN:VEVENT", `UID:${c.cuentaId}-${c.periodo}@finanzas.mazsoluciones.com.ar`, `DTSTAMP:${sello(ahoraUTC)}`,
      `DTSTART:${f}T090000`, `DTEND:${f}T091500`, `SUMMARY:${esc(titulo)}`,
      `DESCRIPTION:${esc("Recordatorio de la app Finanzas de MAZ. Abrí la app para marcarla como pagada.")}`,
      "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc("En 3 días: " + titulo)}`, "TRIGGER:-P3D", "END:VALARM",
      "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc("Hoy: " + titulo)}`, "TRIGGER:PT0S", "END:VALARM",
      "END:VEVENT");
  }
  L.push("END:VCALENDAR");
  return L.join("\r\n") + "\r\n";
}
