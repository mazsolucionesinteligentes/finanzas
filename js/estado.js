// Estado de cada cuenta del mes, totales y gastos contra topes. Funciones puras.

const dias = (desde, hasta) => Math.round((new Date(hasta + "T12:00") - new Date(desde + "T12:00")) / 864e5);

export const ESTADOS = {
  pagado:    { texto: "pagado",          clase: "ok" },
  vencido:   { texto: "vencida",         clase: "ve" },
  pronto:    { texto: "vence pronto",    clase: "va" },
  pendiente: { texto: "a pagar",         clase: "pe" },
  debito:    { texto: "se paga solo",    clase: "de" },
  nodebito:  { texto: "no vi el débito", clase: "va" },
};

/** opciones.google: si hay mail conectado (solo así tiene sentido decir "no vi el débito"). */
export function estadoDe(c, hoy, opciones = {}) {
  let codigo, faltan = null;
  if (c.pagado) codigo = "pagado";
  else if (c.debito) codigo = opciones.google && c.venc && dias(c.venc, hoy) > 3 ? "nodebito" : "debito";
  else if (!c.venc) codigo = "pendiente";
  else {
    faltan = dias(hoy, c.venc);
    codigo = faltan < 0 ? "vencido" : faltan <= 3 ? "pronto" : "pendiente";
  }
  return { codigo, faltan, ...ESTADOS[codigo] };
}

export function totales(lista, hoy) {
  const t = { total: 0, pagado: 0, falta: 0, vencido: 0, debito: 0, sinMonto: 0 };
  for (const c of lista) {
    if (c.monto == null) { if (!c.pagado) t.sinMonto++; continue; }
    t.total += c.monto;
    const e = estadoDe(c, hoy).codigo;
    if (e === "pagado") t.pagado += c.monto;
    else if (e === "debito") t.debito += c.monto;
    else { t.falta += c.monto; if (e === "vencido") t.vencido += c.monto; }
  }
  return t;
}

/** gastos: [{fecha, monto, cat, nota}]; topes: {cat: monto}. aviso: "cerca" (≥80 %) | "pasado" (≥100 %) | null */
export function gastosDelMes(gastos, topes, periodo) {
  const suma = new Map();
  for (const g of gastos) if (g.fecha.startsWith(periodo)) suma.set(g.cat, (suma.get(g.cat) || 0) + g.monto);
  for (const cat of Object.keys(topes || {})) if (!suma.has(cat)) suma.set(cat, 0);
  const cats = [...suma].map(([cat, gastado]) => {
    const tope = topes?.[cat] || null;
    const aviso = !tope ? null : gastado >= tope ? "pasado" : gastado >= tope * 0.8 ? "cerca" : null;
    return { cat, gastado, tope, aviso };
  }).sort((a, b) => b.gastado - a.gastado);
  return { cats, total: cats.reduce((s, c) => s + c.gastado, 0) };
}
