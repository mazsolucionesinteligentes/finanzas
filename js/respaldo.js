// Archivo de respaldo para pasar los datos entre celu y compu (o guardarlos).
export const TABLAS = ["cuentas", "facturas", "gastos", "config", "vistos"];
const VERSION = 1;

export function exportar(datos, fecha = new Date().toISOString()) {
  const limpio = Object.fromEntries(TABLAS.map(t => [t, datos[t] || []]));
  return JSON.stringify({ app: "finanzas-maz", version: VERSION, fecha, datos: limpio }, null, 1);
}

export function importar(texto) {
  let j;
  try { j = JSON.parse(texto); } catch { throw new Error("Ese archivo no es un respaldo de Finanzas."); }
  if (!j || j.app !== "finanzas-maz") throw new Error("Ese archivo no es un respaldo de Finanzas.");
  if (j.version > VERSION) throw new Error("El respaldo es de una versión más nueva de la app. Actualizala y probá de nuevo.");
  const d = j.datos || {};
  const r = {};
  for (const t of TABLAS) {
    if (d[t] != null && !Array.isArray(d[t])) throw new Error("El respaldo está dañado.");
    r[t] = (d[t] || []).filter(x => x && typeof x === "object" && x.id != null);
    if (d[t] && r[t].length !== d[t].length) throw new Error("El respaldo está dañado.");
  }
  return r;
}
