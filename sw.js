/* Macht das Spiel nach dem ersten Laden auch ohne Internet spielbar. Mit Internet kommt immer die neueste Fassung. */
const LAGER = 'schoepfung-6-v12', DATEIEN = ['./', 'index.html', 'lehrkraft.html', 'stil.css', 'inhalte.js', 'spiel.js', 'prolog.js', 'stationen.js', 'rat.js', 'labor.js', 'laborwelt.js', 'laborkarte.js', 'zeitweg.js', 'umwelt.js', 'insel.js', 'inselleben.js', 'fahrrad.js', 'boot.js', 'symbole.js', 'bilder.js', 'bilder/symbole.webp', 'welt.js', 'figuren.js', 'kleintiere.js', 'gestalten.js', 'tauchen.js', 'schloss.js', 'uebung.js', 'kiste.js', 'steuer.js', 'zeichen.js', 'vendor/three.js', 'modelle/menschen.glb', 'modelle/tiere.glb', 'modelle/mehrtiere.glb', 'manifest.webmanifest', 'bilder/symbol-180.png', 'bilder/symbol-192.png', 'bilder/symbol-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(LAGER).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('schoepfung-6-') && k !== LAGER).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(a => { if (a.ok) { const k = a.clone(); e.waitUntil(caches.open(LAGER).then(c => c.put(e.request.url.split('?')[0], k))); } return a; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
