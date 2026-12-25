// 오프라인용: 한 번 열면 인터넷 없이도 돈다. 새 버전은 온라인일 때 받아 온다.
const C = 'kidsgame-v1';
const FILES = ['./', 'index.html', 'shared/kit.js', 'games/02-adventure/index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
