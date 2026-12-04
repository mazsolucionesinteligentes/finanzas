// Conexión con Gmail, solo lectura. El permiso (token) vive en memoria y dura 1 hora: nunca se guarda.
import { GOOGLE_CLIENT_ID } from "../config.js";

const ALCANCE = "https://www.googleapis.com/auth/gmail.readonly";
const API = "https://gmail.googleapis.com/gmail/v1/users/me";
let token = null, vence = 0, cliente = null;

export const disponible = () => !!GOOGLE_CLIENT_ID;

function cargarGIS() {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  return new Promise((ok, mal) => {
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client"; s.async = true;
    s.onload = ok; s.onerror = () => mal(new Error("No pude abrir Google. ¿Hay internet?"));
    document.head.append(s);
  });
}

/** Abre la ventanita de Google. Tiene que llamarse desde un toque del usuario (si no, el navegador la bloquea). */
export async function pedirPermiso({ email, primeraVez } = {}) {
  await cargarGIS();
  return new Promise((ok, mal) => {
    cliente = google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID, scope: ALCANCE, hint: email || undefined,
      callback: r => {
        if (r.error || !r.access_token) return mal(new Error("Google no dio el permiso."));
        if (!google.accounts.oauth2.hasGrantedAllScopes(r, ALCANCE))
          return mal(new Error("Hace falta tildar el permiso para leer los mails. Probá de nuevo y marcá la casilla."));
        token = r.access_token; vence = Date.now() + (r.expires_in - 60) * 1000; ok();
      },
      error_callback: e => mal(new Error(e?.type === "popup_closed" ? "Cerraste la ventana de Google." : "Google no respondió.")),
    });
    cliente.requestAccessToken({ prompt: primeraVez ? "consent" : "" });
  });
}

export const tienePermiso = () => token && Date.now() < vence;

export function olvidar() {
  if (token && window.google?.accounts?.oauth2) google.accounts.oauth2.revoke(token, () => {});
  token = null; vence = 0;
}

async function get(ruta) {
  const r = await fetch(API + ruta, { headers: { Authorization: "Bearer " + token } });
  if (r.status === 401) { token = null; throw new Error("El permiso de Google venció. Tocá de nuevo \"Revisar mis mails\"."); }
  if (!r.ok) throw new Error("Gmail respondió con un error (" + r.status + ").");
  return r.json();
}

export async function miMail() { return (await get("/profile")).emailAddress; }

const b64 = s => {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
};

/** HTML → texto plano sin ejecutar nada (DOMParser crea un documento inerte). */
const sinHtml = html => (new DOMParser().parseFromString(html, "text/html").body?.textContent || "").replace(/\s+/g, " ");

function textoDe(parte) {
  if (!parte) return "";
  if (parte.parts) {
    const planos = parte.parts.map(textoDe).filter(Boolean);
    return planos.join("\n");
  }
  if (!parte.body?.data) return "";
  if (parte.mimeType === "text/plain") return b64(parte.body.data);
  if (parte.mimeType === "text/html") return sinHtml(b64(parte.body.data));
  return "";
}

/** Busca y baja los mails nuevos. vistos: Set de ids ya leídos. Devuelve [{id, de, asunto, texto, fecha}]. */
export async function mailsNuevos(consulta, vistos, max = 60) {
  const lista = await get("/messages?maxResults=" + max + "&q=" + encodeURIComponent(consulta));
  const ids = (lista.messages || []).map(m => m.id).filter(id => !vistos.has(id));
  const salida = [];
  for (const id of ids) {
    const m = await get("/messages/" + id + "?format=full");
    const h = Object.fromEntries((m.payload.headers || []).map(x => [x.name.toLowerCase(), x.value]));
    const fecha = new Date(+m.internalDate).toLocaleDateString("sv");        // AAAA-MM-DD en hora local
    salida.push({ id, de: h.from || "", asunto: h.subject || "", texto: textoDe(m.payload).slice(0, 20000), fecha });
  }
  return salida;
}
