// Service worker de /es/parking-camiones/: primero la red y, sin cobertura, la última copia guardada.
// Solo cubre esta carpeta (su ámbito), no el resto de geomachine.es.
const CACHE = 'parking-camiones-v2';
const PAGE = '/es/parking-camiones/';
const DATA = '/es/parking-camiones/datos.json';

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then(async (c) => {
        await c.addAll([PAGE, DATA]);
        // En la primera visita los estilos ya se bajaron antes de instalarse: se guardan los que enlaza la página.
        const html = await (await c.match(PAGE)).text();
        await c.addAll([...new Set(html.match(/\/_astro\/[\w.\-]+\.(?:css|js)/g) ?? [])]);
      })
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Estilos y scripts de la página: llevan hash en el nombre, así que la copia guardada nunca caduca.
  if (url.pathname.startsWith('/_astro/')) {
    e.respondWith(
      caches.match(url.pathname).then((hit) => hit ?? fetch(e.request).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(url.pathname, copy));
        }
        return res;
      })),
    );
    return;
  }
  if (url.pathname !== PAGE && url.pathname !== DATA) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(url.pathname, copy));
        }
        return res;
      })
      .catch(() => caches.match(url.pathname).then((hit) => hit ?? Response.error())),
  );
});
