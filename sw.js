// Guarda la app en el aparato para que abra sin internet. Los datos no pasan por acá (están en IndexedDB).
const VERSION = "finanzas-v1.2.0";
const ARCHIVOS = ["./", "index.html", "estilo.css", "config.js", "manifest.webmanifest",
  "js/app.js", "js/ui.js", "js/catalogo.js", "js/mes.js", "js/estado.js", "js/lectores.js", "js/aplicar.js",
  "js/respaldo.js", "js/datos.js", "js/google.js", "js/guia.js", "js/avisos.js",
  "iconos/icono-192.png", "iconos/icono-512.png", "iconos/icono-maskable-512.png", "iconos/apple-touch-icon.png"];

self.addEventListener("install", e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;     // Google y Gmail van directo, sin cache
  // Red primero (para recibir arreglos), y si no hay internet, lo guardado.
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
