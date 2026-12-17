const CACHE = 'deadlands-arsenal-v2.4.0';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './css/style.css',
  './js/utils.js',
  './js/audio/engine.js',
  './js/audio/sfx.js',
  './js/audio/music.js',
  './js/config/weapons.js',
  './js/config/enemies.js',
  './js/config/skins.js',
  './js/sprites.js',
  './js/state.js',
  './js/net/lobby.js',
  './js/net/sync.js',
  './js/world/chunks.js',
  './js/world/poi.js',
  './js/world/roads.js',
  './js/world/raid.js',
  './js/build/place.js',
  './js/build/craft.js',
  './js/entities/fx.js',
  './js/entities/player.js',
  './js/entities/weapons.js',
  './js/entities/combat.js',
  './js/entities/waves.js',
  './js/render/weapons.js',
  './js/render/player.js',
  './js/render/enemies.js',
  './js/render/bosses.js',
  './js/render/flora.js',
  './js/render/props.js',
  './js/render/structures.js',
  './js/render/chunks-bake.js',
  './js/render/raid.js',
  './js/render/hud.js',
  './js/render/previews.js',
  './js/render/core.js',
  './js/input.js',
  './js/main/base-cycle.js',
  './js/main/loop.js',
  './js/main/tutorial.js',
  './js/main/hub.js',
  './js/main/admin.js',
  './js/main/social.js',
  './js/main/boot.js'
];

const API_HOST = /(^|\.)supabase\.co$|^country\.is$|^www\.country\.is$/i;
const FONT_HOST = /^(fonts\.googleapis\.com|fonts\.gstatic\.com)$/i;

function putInCache(request, response) {
  if (!response || (!response.ok && response.type !== 'opaque')) return;
  const copy = response.clone();
  caches.open(CACHE).then(cache => cache.put(request, copy)).catch(() => {});
}

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try { url = new URL(request.url); } catch (e) { return; }
  const host = url.hostname;

  if (API_HOST.test(host)) return;

  if (FONT_HOST.test(host)) {
    event.respondWith(
      fetch(request)
        .then(response => { putInCache(request, response); return response; })
        .catch(() => caches.match(request).then(cached => cached || new Response('', { status: 200 })))
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then(response => { putInCache(request, response); return response; })
      .catch(() => caches.match(request, { ignoreSearch: true }).then(cached => cached || caches.match('./index.html')))
  );
});


