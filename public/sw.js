const cacheName = 'hibi-japanese-shell-v12';
const assets = ['/', '/style.css', '/app.js', '/curriculum.js', '/business-dialogues.js', '/progress.js', '/furigana.js', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/barlow-semi-condensed-600.woff2'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then(async (cache) => {
    const responses = await Promise.all(assets.map(async (path) => {
      const response = await fetch(path, { cache: 'reload' });
      if (!response.ok || response.redirected) throw new Error('App shell is unavailable');
      return [path, response];
    }));
    await Promise.all(responses.map(([path, response]) => cache.put(path, response)));
    await self.skipWaiting();
  }));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then(async (names) => {
    await Promise.all(names.filter((name) => name.startsWith('hibi-japanese-shell-') && name !== cacheName)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  }));
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || event.request.method !== 'GET' || !assets.includes(url.pathname)) return;
  event.respondWith(fetch(event.request).catch(async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(url.pathname)) ?? Response.error();
  }));
});
