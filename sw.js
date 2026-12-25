// Guarda el juego entero en el móvil para jugar sin conexión. Solo toca cachés con su prefijo: el dominio lo comparten otros juegos.
const PREFIX = 'sbproto-', VERSION = '0.1.0', CACHE = PREFIX + VERSION;
const FILES = ['index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', "img/aguja.webp","img/boton.webp","img/campo.webp","img/carta.webp","img/cartel.webp","img/casa-bajio.webp","img/casa-espuma.webp","img/casa-mini.webp","img/casa.webp","img/clientes.webp","img/esfera.webp","img/feria.webp","img/gente.webp","img/iconos.webp","img/jasconia.webp","img/logo.webp","img/mar.webp","img/marco.webp","img/mediodia-bajio.webp","img/mediodia-espuma.webp","img/mediodia-mini.webp","img/mediodia.webp","img/niebla-bajio.webp","img/niebla-espuma.webp","img/niebla-mini.webp","img/niebla.webp","img/noche.webp","img/portada.webp","img/retratos.webp","img/roque-bajio.webp","img/roque-espuma.webp","img/roque-mini.webp","img/roque.webp","img/tabla.webp","img/tablaverde.webp","img/vida.webp"];
const di = async (m) => { for (const c of await self.clients.matchAll({ includeUncontrolled: true })) c.postMessage(m); };
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE); let n = 0;
    const uno = async (f) => { const url = new URL(f, self.registration.scope).href; if (!(await cache.match(url))) { for (let i = 0; ; i++) try { const r = await fetch(url + '?v=' + VERSION, { cache: f.startsWith('img/') ? 'default' : 'reload' }); if (!r.ok) throw new Error(f + ' ' + r.status); await cache.put(url, r); break; } catch (e) { if (i >= 4) throw e; await new Promise((ok) => setTimeout(ok, 500 * (i + 1))); } } di({ sb: 'baja', n: ++n, de: FILES.length }); };
    const cola = FILES.slice(); await Promise.all(Array.from({ length: 4 }, async () => { while (cola.length) await uno(cola.shift()); })); await self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => { e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k); await self.clients.claim(); di({ sb: 'listo' }); })()); });
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url); if (req.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => { const cache = await caches.open(CACHE), hit = await cache.match(req.mode === 'navigate' ? new URL('index.html', self.registration.scope).href : url.origin + url.pathname); return hit || fetch(req); })());
});
