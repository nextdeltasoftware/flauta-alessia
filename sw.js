/*
 * Service worker: guarda la web entera en el iPad para usarla sin internet.
 * Primero la red (y se guarda lo que llega); sin internet, lo guardado. Así refrescar enseña siempre
 * la última versión, sin tocar nada aquí. VERSION sólo hace falta cambiarla para
 * tirar la caché entera (por ejemplo, si se borra un fichero).
 */
const VERSION = 'flauta-v9';
const FICHEROS = [
  './',
  'index.html',
  'css/estilos.css',
  'css/vista2.css',
  'js/vista2.js',
  'js/datos.js',
  'js/dibujos.js',
  'js/sonido.js',
  'js/oido.js',
  'js/pasajes.js',
  'js/app.js',
  'js/pantalla-pasajes.js',
  'js/fundamentos-datos.js',
  'js/fundamentos-lecciones.js',
  'js/pantalla-fundamentos.js',
  'js/nube.js',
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

// Primero la red y, si no hay, la copia guardada (07/12/2026). Antes era al revés (primero la copia), y
// al refrescar se veía la versión anterior hasta la visita siguiente; con la red primero, refrescar enseña
// lo último, y sin internet sigue funcionando con lo guardado.
// La librería de Firestore viene del CDN de Google con la versión en la ruta, así que no cambia nunca:
// primero la copia guardada, y si no está, la red (y se guarda). Sin ella, Pasajes no funcionaría sin
// internet. Las llamadas a la base de datos (otro dominio) no se tocan: las gestiona la propia librería.
const LIBRERIAS = 'https://www.gstatic.com/firebasejs/';

self.addEventListener('fetch', (e) => {
  if (e.request.method === 'GET' && e.request.url.startsWith(LIBRERIAS)) {
    e.respondWith(
      caches.open(VERSION).then((cache) =>
        cache.match(e.request).then((guardada) => guardada || fetch(e.request).then((r) => {
          if (r.ok) cache.put(e.request, r.clone());
          return r;
        })))
    );
    return;
  }
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(VERSION).then((cache) =>
      fetch(e.request, { cache: 'no-cache' })
        .then((r) => { if (r.ok) cache.put(e.request, r.clone()); return r; })
        .catch(() => cache.match(e.request, { ignoreSearch: true }))
    )
  );
});
