/* Service worker: cache aset untuk offline (aman di Vite dev maupun static server) */
const CACHE = 'itsag-v4';
const ASSETS = ['./', './index.html', './styles.css', './data.js', './app.js', './manifest.webmanifest',
  './fonts/inter-latin-400-normal.woff2', './fonts/inter-latin-500-normal.woff2', './fonts/inter-latin-600-normal.woff2', './fonts/inter-latin-700-normal.woff2',
  './icons/logo.png', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/favicon.png', './icons/apple-touch-icon.png'];

async function isViteDev() {
  try {
    const res = await fetch('./styles.css', { cache: 'no-store' });
    const ct = res.headers.get('content-type') || '';
    return !ct.includes('text/css');
  } catch (e) {
    return false;
  }
}

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    if (!(await isViteDev())) {
      const c = await caches.open(CACHE);
      await c.addAll(ASSETS);
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const vite = await isViteDev();
    const ks = await caches.keys();
    await Promise.all(ks.filter((k) => vite || k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
    if (vite) {
      await self.registration.unregister();
    }
  })());
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || url.pathname.startsWith('/@')) return;
  e.respondWith(fetch(e.request).then((res) => {
    const ct = res.headers.get('content-type') || '';
    const isBrokenCss = url.pathname.endsWith('.css') && !ct.includes('text/css');
    if (res.ok && !isBrokenCss) {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
    }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || caches.match('./index.html'))));
});
