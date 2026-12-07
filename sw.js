/*
 * Service worker: guarda la web entera en el iPad para usarla sin internet.
 * Primero la caché, y por detrás se refresca desde la red cada fichero pedido: una versión nueva
 * entra sola en la siguiente visita, sin tocar nada aquí. VERSION sólo hace falta cambiarla para
 * tirar la caché entera (por ejemplo, si se borra un fichero).
 */
const VERSION = 'flauta-v1';
const FICHEROS = [
  './',
  'index.html',
  'css/estilos.css',
  'js/datos.js',
  'js/dibujos.js',
  'js/sonido.js',
  'js/oido.js',
  'js/app.js',
  'manifest.webmanifest',
  'img/icono.svg',
  'img/icono-180.png',
  'img/icono-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FICHEROS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const guardada = await cache.match(e.request, { ignoreSearch: true });
      const deRed = fetch(e.request)
        .then((r) => { if (r.ok) cache.put(e.request, r.clone()); return r; })
        .catch(() => guardada);
      return guardada || deRed;
    })
  );
});
