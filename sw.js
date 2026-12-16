const CACHE = 'deadlands-arsenal-v2.3.5';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './css/style.css',
  './js/utils.js',
  './js/audio.js',
  './js/config.js',
  './js/sprites.js',
  './js/state.js',
  './js/net.js',
  './js/world.js',
  './js/map.js',
  './js/build.js',
  './js/entities/fx.js',
  './js/entities/player.js',
  './js/entities/combat.js',
  './js/entities/waves.js',
  './js/render/weapons.js',
  './js/render/characters.js',
  './js/render/world.js',
  './js/render/raid.js',
  './js/render/core.js',
  './js/input.js',
  './js/main/loop.js',
  './js/main/hub.js',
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


