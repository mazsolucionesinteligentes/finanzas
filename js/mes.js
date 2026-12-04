// Arma las cuentas de un mes a partir de lo que la persona definió (y de las facturas que ya llegaron).

export const periodoDe = fecha => fecha.slice(0, 7);

export function mover(periodo, n) {
  const [a, m] = periodo.split("-").map(Number);
  const t = a * 12 + (m - 1) + n;
  return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, "0")}`;
}

const diasDelMes = periodo => { const [a, m] = periodo.split("-").map(Number); return new Date(a, m, 0).getDate(); };

/** Día de vencimiento dentro del período; si el mes es más corto, el último día. */
export function vencDelMes(dia, periodo) {
  if (!dia) return null;
  return `${periodo}-${String(Math.min(dia, diasDelMes(periodo))).padStart(2, "0")}`;
}

const distancia = (desde, hasta) => {
  const [a1, m1] = desde.split("-").map(Number), [a2, m2] = hasta.split("-").map(Number);
  return (a2 - a1) * 12 + (m2 - m1);
};

/**
 * defs: [{id, nombre, cat, empresaId?, dia, monto, debito?, cuotas?:{total, primera:"AAAA-MM"}, baja?:"AAAA-MM"}]
 * facturas: [{id:"cuentaId|AAAA-MM", cuentaId, periodo, monto, venc, pagado:{fecha, medio}|null, origen}]
 */
export function cuentasDelMes(defs, facturas, periodo) {
  const porCuenta = new Map(facturas.filter(f => f.periodo === periodo).map(f => [f.cuentaId, f]));
  const lista = [];
  for (const d of defs) {
    if (d.baja && distancia(d.baja, periodo) >= 0) continue;
    let cuota = null;
    if (d.cuotas) {
      const n = distancia(d.cuotas.primera, periodo) + 1;
      if (n < 1 || n > d.cuotas.total) continue;
      cuota = `${n} de ${d.cuotas.total}`;
    }
    const f = porCuenta.get(d.id);
    lista.push({
      id: `${d.id}|${periodo}`, cuentaId: d.id, periodo, nombre: d.nombre, cat: d.cat, empresaId: d.empresaId || null,
      monto: f?.monto ?? d.monto ?? null,
      venc: f?.venc ?? vencDelMes(d.dia, periodo),
      estimado: !f || f.origen === "auto",
      debito: !!d.debito, cuota,
      pagado: f?.pagado || null,
    });
  }
  return lista.sort((a, b) => (a.venc || "9999").localeCompare(b.venc || "9999"));
}
