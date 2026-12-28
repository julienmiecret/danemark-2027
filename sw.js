// Service worker — Danemark 2026-2027 (PWA hors-ligne)
// Généré par build.mjs — ne pas éditer directement.
const VERSION = '89cf5c47';
const CACHE = 'danemark2027-' + VERSION;
const PRECACHE = ["./","index.html","styles.19dccf81.css","app.8f3b1450.js","manifest.json","icon-192.png","icon-512.png","assets/odense-guest.pdf"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  // supprimer TOUS les anciens caches (versioning efficace : aucun résidu)
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Maps / TikTok / IG : réseau direct

  // Open-Meteo (slots météo) : réseau d'abord, cache (clé = URL) en secours.
  if (url.hostname === "api.open-meteo.com") {
    e.respondWith(
      fetch(req)
        .then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Navigation : réseau d'abord (index.html change à chaque build → version
  // vue immédiatement), cache si hors-ligne.
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; })
        .catch(() => caches.match(req).then((c) => c || caches.match("./")))
    );
    return;
  }

  // Assets (hash de contenu = immuables) : cache d'abord, réseau en secours.
  e.respondWith(
    caches.match(req).then((c) => c || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c2) => c2.put(req, copy)); }
      return res;
    }))
  );
});
