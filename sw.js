/* Service worker: gör sidan användbar offline i hallen.
   Höj VERSION när filer ändras så att gamla cachen rensas. */
const VERSION = 'v74';
const CACHE = 'sekretariat-' + VERSION;
const FILES = [
  './',
  'index.html',
  'css/style.css',
  'js/app.js',
  'manifest.webmanifest',
  'img/apple-touch-icon.png', 'img/icon-192.png', 'img/icon-512.png',
  'img/logo.webp', 'img/logo@3x.webp',
  'img/pad.webp',
  'img/avv.jpg', 'img/fri.jpg', 'img/goal.jpg', 'img/pen.jpg', 'img/stop.jpg', 'img/straff.jpg',
  'img/ibis1.jpg', 'img/ibis2.jpg', 'img/ibis3.jpg',
  'fonts/barlow-400.woff2', 'fonts/barlow-500.woff2', 'fonts/barlow-600.woff2', 'fonts/barlow-700.woff2',
  'fonts/barlow-condensed-600.woff2', 'fonts/barlow-condensed-700.woff2'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('sekretariat-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Nätet först (max 3 s, hallens wifi kan vara segt), annars cachen. */
function networkFirst(req) {
  return caches.open(CACHE).then(cache => {
    const net = fetch(req).then(res => {
      if (res.ok) cache.put(req, res.clone());
      return res;
    });
    net.catch(() => {}); // undvik ohanterat fel om timeouten vann
    const timeout = new Promise(resolve => setTimeout(resolve, 3000));
    return Promise.race([net, timeout])
      .then(res => res || cache.match(req, { ignoreSearch: true }).then(hit => hit || net))
      .catch(() => cache.match(req, { ignoreSearch: true })
        .then(hit => hit || (req.mode === 'navigate' ? cache.match('./') : Response.error())));
  });
}

/* Cachen först för bilder och typsnitt, som sällan ändras. */
function cacheFirst(req) {
  return caches.open(CACHE).then(cache => cache.match(req).then(hit => hit || fetch(req).then(res => {
    if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
    return res;
  })));
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.destination === 'image' || req.destination === 'font') return e.respondWith(cacheFirst(req));
  e.respondWith(networkFirst(req));
});
