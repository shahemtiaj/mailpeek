// MailPeek service worker: offline app shell + Android share target.
const CACHE = 'mailpeek-v3';
const SHELL = ['./', 'index.html', 'app.html', 'site.css', 'fonts.css', 'vendor/fonts/inter-400.woff2', 'vendor/fonts/inter-600.woff2', 'parser.js', 'parser-worker.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== 'eml-shared').map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);

  // Files shared to the installed app (Android share sheet)
  if (e.request.method === 'POST' && url.pathname.endsWith('/share-target')) {
    e.respondWith((async () => {
      const form = await e.request.formData();
      const cache = await caches.open('eml-shared');
      let i = 0;
      for (const f of form.getAll('files')) {
        if (!(f instanceof File)) continue;
        await cache.put(`shared/${Date.now()}-${i++}`,
          new Response(f, { headers: { 'x-name': encodeURIComponent(f.name || 'shared.eml') } }));
      }
      return Response.redirect('./app.html?shared=1', 303);
    })());
    return;
  }

  if (e.request.method !== 'GET') return;

  // Same-origin: network first so updates arrive, cache as offline fallback
  if (url.origin === location.origin) {
    e.respondWith(fetch(e.request)
      .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match(url.pathname.endsWith('app.html')?'app.html':'index.html'))));
    return;
  }

  // Google Fonts: cache after first use
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.host)) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
    })));
  }
});
