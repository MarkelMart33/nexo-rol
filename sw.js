const CACHE = 'nexo-static-v109';
const FILES = ['./assets/mesa/grano-cuero.png', './assets/mesa/fibra-papel.png', './assets/mesa/metal-cepillado.png', './src/nexo/decor-materials.js?v=2', './src/nexo/decor-models.js?v=4', './assets/vendor/three.module.min.js', './assets/mesa/hiedra-rastrera.svg?v=3', './assets/mesa/roble.svg', './assets/mesa/cuero.svg', './assets/mesa/papel.svg', './assets/mesa/metal.svg', './assets/mesa/hiedra.svg',
  './', './index.html', './src/traveller/styles.css?v=57', './supabase/cloud-config.js?v=2', './src/nexo/cloud-sync.js?v=9', './src/traveller/app.js?v=57', './src/traveller/traveller-index.js?v=38', './src/traveller/traveller-pdf.js?v=38', './src/traveller/hangar.js?v=38', './src/traveller/characters.js?v=4', './src/vampiro/vampire.js?v=19', './src/vampiro/vampire.css?v=8', './src/vampiro/vampire-mesa.css?v=2', './src/dnd/dnd-progresion.js?v=1', './src/dnd/dnd.js?v=20', './src/dnd/dnd.css?v=9', './src/tormentas/tormentas.js?v=12', './src/tormentas/tormentas.css?v=5', './src/tormentas/tormentas-mesa.css?v=3', './src/cthulhu/cthulhu.js?v=12', './src/cthulhu/cthulhu.css?v=5', './src/cthulhu/cthulhu-mesa.css?v=2', './src/pathfinder/pathfinder.js?v=13', './src/pathfinder/pathfinder.css?v=5', './src/pathfinder/pathfinder-mesa.css?v=2', './src/nexo/profile.js?v=9', './src/nexo/profile.css?v=7', './src/nexo/terminal-shell.js?v=67', './src/nexo/terminal-shell.css?v=1', './src/nexo/nexo.css?v=3', './src/nexo/mesa.css?v=17', './src/nexo/icons.js?v=4', './src/nexo/dice.js?v=6', './src/nexo/dice.css?v=5', './src/nexo/apartados.css?v=5', './src/nexo/fx.css?v=3', './src/nexo/base.css?v=2', './src/nexo/fx.js?v=2', './src/vampiro/vampire-escena.js?v=1', './src/vampiro/vampire-da-escena.js?v=1', './src/traveller/traveller-escena.js?v=1', './src/tormentas/tormentas-escena.js?v=1', './src/pathfinder/pathfinder-escena.js?v=2', './src/nexo/escenas.js?v=2', './src/nexo/escenas.css?v=1', './src/dnd/dnd-escena.js?v=1', './src/cthulhu/cthulhu-escena.js?v=1', './src/nexo/apartados.js?v=9', './src/traveller/traveller-manual-reglas.js?v=1', './src/traveller/traveller-manual.js?v=2', './src/traveller/traveller-apartados.js?v=1', './src/vampiro/vampiro-manual-reglas.js?v=1', './src/vampiro/vampiro-manual.js?v=2', './src/dnd/dnd-manual-reglas.js?v=1', './src/dnd/dnd-manual.js?v=2', './src/tormentas/tormentas-manual-reglas.js?v=1', './src/tormentas/tormentas-manual.js?v=3', './src/cthulhu/cthulhu-manual-reglas.js?v=1', './src/cthulhu/cthulhu-manual.js?v=2', './src/pathfinder/pathfinder-manual-reglas.js?v=1', './src/pathfinder/pathfinder-manual.js?v=3', './src/nexo/copias.js?v=1', './src/nexo/ficha.css?v=1', './src/nexo/ficha.js?v=2', './src/nexo/juego.css?v=1', './src/nexo/juego.js?v=3', './src/nexo/partida.js?v=1', './src/nexo/partida.css?v=1', './src/nexo/master-datos.js?v=1', './src/nexo/master.css?v=1', './src/nexo/master.js?v=2', './src/nexo/grupo.css?v=1', './src/nexo/grupo.js?v=2', './src/pathfinder/pathfinder-progresion.js?v=1', './src/nexo/mundo.css?v=1', './src/nexo/mundo.js?v=1', './manifest.webmanifest?v=2', './assets/fondos/nexo-bridge-background.jpg', './assets/fondos/nexo-home-planet.jpg',
  './assets/iconos/icon.svg', './assets/iconos/icon-192.png', './assets/iconos/icon-512.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(caches.match(request).then(cached => {
    if (cached) return cached;
    return fetch(request).then(response => {
      // La copia se saca antes de entregar la respuesta: después ya está gastada y no se puede guardar.
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(request, copy));
      }
      return response;
    }).catch(() => request.mode === 'navigate' ? caches.match('./index.html') : Response.error());
  }));
});
