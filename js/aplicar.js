// Lo que leyeron los lectores → cambios en las facturas guardadas. Puro: devuelve las facturas a guardar.
import { periodoDe, mover } from "./mes.js";

export function aplicar(resultados, facturas, hoy) {
  const mapa = new Map(facturas.map(f => [f.id, { ...f }]));
  const tocadas = new Set();
  for (const r of resultados) {
    if (r.tipo === "factura") {
      const periodo = periodoDe(r.venc || hoy), id = `${r.cuentaId}|${periodo}`;
      const prev = mapa.get(id);
      mapa.set(id, { id, cuentaId: r.cuentaId, periodo, monto: r.monto, venc: r.venc || prev?.venc || null,
                     pagado: prev?.pagado || null, origen: "mail" });
      tocadas.add(id);
    } else if (r.tipo === "pago") {
      const p = periodoDe(r.fecha);
      const impaga = [...mapa.values()]
        .filter(f => f.cuentaId === r.cuentaId && !f.pagado && (f.periodo === p || f.periodo === mover(p, -1)))
        .sort((a, b) => a.periodo.localeCompare(b.periodo))[0];
      const pagado = { fecha: r.fecha, medio: r.medio };
      if (impaga) { impaga.pagado = pagado; tocadas.add(impaga.id); continue; }
      const id = `${r.cuentaId}|${p}`;
      if (mapa.has(id)) continue;                                  // ya estaba paga
      mapa.set(id, { id, cuentaId: r.cuentaId, periodo: p, monto: r.monto, venc: null, pagado, origen: "mail" });
      tocadas.add(id);
    }
  }
  return [...tocadas].map(id => mapa.get(id));
}
