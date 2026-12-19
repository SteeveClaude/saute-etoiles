// Service worker : permet de faire fonctionner l'application sans réseau.
// Pour forcer une mise à jour chez tous les appareils, changez le numéro de VERSION.
const VERSION = 'saute-etoiles-v1';
const FICHIERS = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Cache d'abord, puis mise à jour en arrière-plan (les changements arrivent à l'ouverture suivante).
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const cache = await c.match(e.request, {ignoreSearch: true});
    const reseau = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => cache);
    return cache || reseau;
  }));
});
