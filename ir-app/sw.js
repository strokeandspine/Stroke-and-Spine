/* IR Atlas offline cache. Bump VERSION when any file changes. */
const VERSION = 'ir-atlas-v2';
const FILES = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'icon.svg',
  'js/engine.js', 'js/calc-neuro.js', 'js/calc-body.js', 'js/calc-tools.js', 'js/calc-procedures.js', 'js/procedures.js',
  'js/guidelines-neuro.js', 'js/guidelines-body.js', 'js/anatomy.js', 'js/app.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok && (new URL(e.request.url).origin === location.origin || e.request.url.includes('fonts.g'))) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match('index.html'))));
});
