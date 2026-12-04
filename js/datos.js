// Base local (IndexedDB). Nada sale del dispositivo.
import { TABLAS } from "./respaldo.js";

let db;
const pedir = r => new Promise((ok, mal) => { r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });

export async function abrir() {
  if (db) return db;
  const r = indexedDB.open("finanzas-maz", 1);
  r.onupgradeneeded = () => { for (const t of TABLAS) if (!r.result.objectStoreNames.contains(t)) r.result.createObjectStore(t, { keyPath: "id" }); };
  db = await pedir(r);
  if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});   // que el navegador no la borre sola
  return db;
}

const tx = async (tablas, modo) => (await abrir()).transaction(tablas, modo);
const fin = t => new Promise((ok, mal) => { t.oncomplete = ok; t.onerror = () => mal(t.error); t.onabort = () => mal(t.error); });

export async function todo() {
  const t = await tx(TABLAS, "readonly");
  const r = {};
  for (const n of TABLAS) r[n] = await pedir(t.objectStore(n).getAll());
  return r;
}

export async function guardar(tabla, obj) { const t = await tx([tabla], "readwrite"); t.objectStore(tabla).put(obj); await fin(t); }
export async function guardarVarios(tabla, lista) {
  const t = await tx([tabla], "readwrite"); for (const o of lista) t.objectStore(tabla).put(o); await fin(t);
}
export async function borrar(tabla, id) { const t = await tx([tabla], "readwrite"); t.objectStore(tabla).delete(id); await fin(t); }

export async function reemplazarTodo(datos) {
  const t = await tx(TABLAS, "readwrite");
  for (const n of TABLAS) { const s = t.objectStore(n); s.clear(); for (const o of datos[n] || []) s.put(o); }
  await fin(t);
}

export async function borrarTodo() { await reemplazarTodo({}); }

export async function config(id, defecto = null) {
  const t = await tx(["config"], "readonly");
  const r = await pedir(t.objectStore("config").get(id));
  return r ? r.valor : defecto;
}
export const guardarConfig = (id, valor) => guardar("config", { id, valor });
