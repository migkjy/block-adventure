// 오프라인용: 한 번 열면 인터넷 없이도 돈다. 새 버전은 온라인일 때 받아 온다.
const C = 'kidsgame-v11b';
const FILES = ['./', 'index.html', 'shared/kit.js', 'shared/content.js', 'shared/story.js', 'games/02-adventure/', 'games/02-adventure/index.html', 'manifest.json', 'assets/bg-camp.webp', 'assets/bg-dungeon.webp', 'assets/bomb.webp', 'assets/boss.webp', 'assets/chest-closed.webp', 'assets/chest-open.webp', 'assets/friend-cat.webp', 'assets/friend-dino.webp', 'assets/friend-dog.webp', 'assets/friend-dragon.webp', 'assets/friend-fox.webp', 'assets/friend-frog.webp', 'assets/friend-octopus.webp', 'assets/friend-owl.webp', 'assets/friend-panda.webp', 'assets/friend-penguin.webp', 'assets/friend-turtle.webp', 'assets/friend-unicorn.webp', 'assets/gem-shot.webp', 'assets/icon-512.webp', 'assets/mon-blue.webp', 'assets/mon-gold.webp', 'assets/mon-green.webp', 'assets/mon-ice.webp', 'assets/mon-mint.webp', 'assets/mon-orange.webp', 'assets/mon-purple.webp', 'assets/mon-yellow.webp', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {}))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { if (!r.ok) return r; const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
