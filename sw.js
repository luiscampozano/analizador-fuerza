// Service worker: la app funciona sin internet despues de la primera visita.
const VERSION = 'af-2.82.0';
const EXTERNOS = ['cdn.jsdelivr.net', 'storage.googleapis.com'];
const BASE = ['./', 'index.html', 'style.css', 'manifest.json', 'iconos/icono-192.png', 'iconos/icono-512.png', 'iconos/logo.png', 'iconos/favicon.png',
  'js/app.js', 'js/sencillo.js', 'js/tour.js', 'js/ejercicios.js', 'js/fisica.js', 'js/analisis.js', 'js/pose.js', 'js/render.js', 'js/historial.js', 'js/lector.js',
  'js/excel.js', 'js/sesiones.js', 'js/trayectoria.js', 'js/tecnica.js', 'js/vivo.js', 'js/almacen.js', 'js/pdf.js', 'js/entrenar.js', 'js/importar.js', 'js/progreso.js', 'js/objetivos.js', 'js/nutricion.js', 'js/alimentos.js', 'js/perfil.js', 'js/nube.js', 'js/comunidad.js', 'js/bienvenida.js', 'js/tarjetas.js', 'js/anatomia.js', 'js/atras.js', 'js/conteo.js', 'js/ritmo.js', 'js/anual.js', 'js/version.js', 'js/actividad.js', 'js/etiqueta.js', 'js/piernas.js', 'js/figura.js', 'js/muneco.js', 'js/ejercicios3d.js', 'js/datos3d.js', 'js/pasos.js', 'js/idioma.js', 'js/idioma_en.js', 'js/ejercicios_en.js', 'js/pasos_en.js', 'js/plan.js', 'js/equipo.js', 'js/vista3d.js', 'js/consentia.js', 'js/salud.js', 'js/nativo.js', 'js/glosario.js', 'js/grabar.js', 'js/unidades.js', 'js/maquina.js', 'js/macros3d.js', 'privacidad.html', 'normas.html', 'terminos.html', 'fuentes.html', 'privacy.html', 'guidelines.html', 'terms.html',
  'vendor/jspdf/jspdf.umd.min.js', 'vendor/jspdf/jspdf.plugin.autotable.min.js',
  'vendor/mp4-muxer.mjs', 'vendor/mediabunny.min.mjs'];

// v2.79.0 los ejercicios en 3D (/3d/v1/...) van en una caché aparte que NO se borra al actualizar la app; tope de 60 MB:
// si se pasa, se borran los más antiguos. Cada archivo se guarda solo cuando alguien lo abre.
const CACHE_3D = 'af-3d-v1', TOPE_3D = 60e6;
const CACHE_IMG = 'af-3d-img-v1'; // v2.80.0 imágenes de «Cómo se hace» y las listas (como mucho 11 MB en total)
let cola3d = Promise.resolve();
async function guardar3d(req, resp) {
  const datos = await resp.blob(), c = await caches.open(CACHE_3D);
  await c.put(req, new Response(datos, { headers: { 'content-type': resp.headers.get('content-type') || 'application/octet-stream', 'x-peso': String(datos.size) } }));
  const claves = await c.keys(), pesos = await Promise.all(claves.map((k) => c.match(k).then((r) => +((r && r.headers.get('x-peso')) || 0))));
  let total = pesos.reduce((a, b) => a + b, 0);
  for (let i = 0; i < claves.length - 1 && total > TOPE_3D; i++) { if (claves[i].url.includes('/visor')) continue; await c.delete(claves[i]); total -= pesos[i]; }
}
async function pedir3d(e) {
  const ya = await caches.open(CACHE_3D).then((c) => c.match(e.request)); if (ya) return ya;
  const r = await fetch(e.request);
  if (r.status === 200 && !/text\/html/.test(r.headers.get('content-type') || '')) { const copia = r.clone(); cola3d = cola3d.then(() => guardar3d(e.request, copia)).catch(() => {}); e.waitUntil(cola3d); }
  return r;
}

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k !== CACHE_3D && k !== CACHE_IMG).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.origin === location.origin && url.pathname.startsWith('/api/')) return; // la nube siempre por red, nunca del cache
  if (url.origin === location.origin && url.pathname.startsWith('/media/')) return; // videos: directo de la red (pide por partes)
  if (url.origin === location.origin && url.pathname.includes('/3d/v1/img/')) { // v2.80.0 no cambian: primero lo guardado
    e.respondWith(caches.open(CACHE_IMG).then((c) => c.match(e.request).then((r) => r || fetch(e.request).then((resp) => {
      if (resp.status === 200 && /^image\//.test(resp.headers.get('content-type') || '')) { const copia = resp.clone(); e.waitUntil(c.put(e.request, copia).catch(() => {})); }
      return resp;
    }))));
    return;
  }
  if (url.origin === location.origin && (url.pathname.includes('/3d/v') || url.pathname.includes('/vendor/ejercicios3d/visor'))) { e.respondWith(pedir3d(e)); return; } // v2.79.0
  const externo = EXTERNOS.includes(url.hostname);
  if (url.origin !== location.origin && !externo) return;
  const pesado = externo || url.pathname.includes('/modelos/') || url.pathname.includes('/vendor/');
  if (pesado) { // modelos y librerias: del cache si ya estan (no cambian)
    e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((resp) => {
      if (resp.ok) { const copia = resp.clone(); caches.open(VERSION).then((c) => c.put(e.request, copia)); }
      return resp;
    })));
    return;
  }
  // el resto: red primero (para recibir mejoras), cache si no hay conexion
  e.respondWith(fetch(e.request).then((resp) => {
    if (resp.ok) { const copia = resp.clone(); caches.open(VERSION).then((c) => c.put(e.request, copia)); }
    return resp;
  }).catch(() => caches.match(e.request).then((r) => r || caches.match(e.request, { ignoreSearch: true })).then((r) => r || caches.match('index.html')))); // v2.76.0 ignoreSearch: privacidad.html?lang=es sin conexión
});
