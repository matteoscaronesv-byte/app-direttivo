/* App Direttivo – service worker: sempre aggiornata quando c'è rete, funziona anche senza.
   Non tocca mai le richieste all'archivio né i dati meteo (richieste verso altri indirizzi). */
const CACHE = "ctdir-1.22.1";
const FILES = ["./", "index.html", "app.js", "config.js", "leaflet.js", "leaflet.css", "logo.png", "logo-app.png", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "logo-bianco.png", "relazione.js"];
/* 1.9 i moduli e la locandina del Comitato arrivano dall'archivio e restano nella cache «ctdir-stampa» (non si cancella con gli aggiornamenti) */
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE && x.indexOf("ctdir-") === 0 && x.indexOf("ctdir-dati") !== 0 && x !== "ctdir-stampa").map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === "navigate" ? caches.match("index.html") : Response.error()))));
});
