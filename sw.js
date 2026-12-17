// Daddy Chameleon: network first, cached copy when offline (practice mode still works).
// Kun lisäät tai uudelleennimeät tiedostoja, päivitä FILES-lista ja nosta CACHE-versiota (daddy-v3, ...).
const CACHE = 'daddy-v2';
const FILES = [
  './', './index.html', './style.css', './manifest.json', './icon-192.png', './icon-512.png',
  './js/01-config.js', './js/02-i18n.js', './js/03-rooms.js', './js/04-scene.js', './js/05-world.js',
  './js/06-daddy.js', './js/07-paint-ui.js', './js/08-input.js', './js/09-multiplayer.js',
  './js/10-rounds.js', './js/11-ui.js', './js/12-camo.js', './js/13-main.js',
  'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
  'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'
];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = e.request.url;
  if (!u.startsWith(self.location.origin) && !FILES.includes(u)) return; // leave game-connection traffic alone
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); return r; })
    .catch(() => caches.match(e.request)));
});
