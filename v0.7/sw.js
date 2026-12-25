// 오프라인용: 한 번 열면 인터넷 없이도 돈다. 새 버전은 온라인일 때 받아 온다.
const C = 'kidsgame-v7';
const FILES = ['./', 'index.html', 'shared/kit.js', 'shared/content.js', 'shared/story.js', 'games/02-adventure/', 'games/02-adventure/index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {}))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { if (!r.ok) return r; const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
