/* App Direttivo – service worker 2.26: l'app si apre subito dalla copia sul dispositivo, anche senza rete.
   Quando nel sito c'è una versione nuova (questo file cambia) si scarica tutta in sottofondo e si usa solo se è completa:
   se il caricamento su GitHub è a metà resta la versione di prima e si riprova più tardi.
   Le richieste all'archivio (Google) e i dati meteo non passano mai da qui. */
const VER = "1.25.0", CACHE = "ctdir-" + VER, PRE = "ctdir-";
const FILES = ["./", "app.js?v=1.25.0", "config.js", "leaflet.js", "leaflet.css", "logo.png", "logo-app.png", "logo-bianco.png", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "relazione.js"];
const VIVI = ["config.js"];      // si usano dalla copia e si ricontrollano ogni volta
const TIENI = ["ctdir-dati", "ctdir-stampa", "ctdir-font", "ctdir-icone"];
const dallaRete = async (f) => { const r = await fetch(new Request(f, { cache: "no-cache" })); if (!r.ok) throw new Error(f + " " + r.status); 
  if (f === "./" || /\?v=/.test(f)) { const t = await r.clone().text(); if (t.slice(0, 3000).indexOf("ver-app:" + VER) < 0) throw new Error("versione incompleta: " + f); } return r; };
self.addEventListener("install", e => e.waitUntil((async () => { const c = await caches.open(CACHE); await Promise.all(FILES.map(async f => c.put(f, await dallaRete(f)))); await self.skipWaiting(); })()));
self.addEventListener("activate", e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.indexOf(PRE) === 0 && k !== CACHE && !TIENI.some(t => k.indexOf(t) === 0)) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url); if (r.method !== "GET") return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) { e.respondWith((async () => { const c = await caches.open(PRE + "font"), h = await c.match(r.url); if (h) return h; const n = await fetch(r.url, { mode: "cors", credentials: "omit" }); if (n.ok) c.put(r.url, n.clone()); return n; })().catch(() => fetch(r))); return; }
  if (u.origin !== location.origin || u.pathname.indexOf(new URL("./", self.registration.scope).pathname) !== 0) return;
  const nome = u.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (nome === "manifest.webmanifest") { e.respondWith((async () => { const d = await caches.open(PRE + "icone"), m = await d.match("manifest"); if (m) return m; return (await caches.match("manifest.webmanifest", { ignoreSearch: true })) || fetch(r); })()); return; }      // icone del Comitato: solo su questo dispositivo
  e.respondWith((async () => {
    const c = await caches.open(CACHE), nav = r.mode === "navigate", h = nav && (nome === "" || nome === "index.html") ? await c.match("./") : await c.match(u.search && /^\?v=/.test(u.search) ? nome + u.search : nome, { ignoreSearch: !/^\?v=/.test(u.search) });
    if (h && !VIVI.includes(nome)) return h;
    
    const rete = fetch(r).then(n => { if (n.ok && !nav && !u.search) { const cp = n.clone(); e.waitUntil(caches.open(CACHE).then(x => x.put(nome, cp))); } return n; });
    if (h) { e.waitUntil(rete.catch(() => { })); return h; }
    try { return await rete; } catch (x) { return (await caches.match(r, { ignoreSearch: true })) || (nav ? await c.match("./") : null) || Response.error(); }
  })());
});

