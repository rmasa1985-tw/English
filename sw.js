// 離線快取：先用快取秒開（搭車沒訊號也能用）。新版整組重新下載好才換上去，下次打開就是新的，不會新舊檔案混在一起。
// 修改任何檔案後，把 VERSION 加 1，手機才會確實換新。
const VERSION = 'v30-a8b672a5';
const CACHE = 'eng-' + VERSION;
const PICS = 'pics-v1'; // 看圖題的照片：看到哪張存哪張，換新版也留著，不用重新下載。換掉某張照片時，檔名要改
const ASSETS = [
  './garden/art.js',
  './garden/cross.js',
  './garden/data-buildings.js',
  './garden/data-crops.js',
  './garden/data-dream.js',
  './garden/data-fish.js',
  './garden/data-gems.js',
  './garden/data-pets.js',
  './garden/data-trader.js',
  './garden/font.css',
  './garden/fx.js',
  './garden/game.js',
  './garden/index.html',
  './garden/world.js',
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/app.js',
  './js/content.js',
  './js/part1/scene-kit.js',
  './js/part1/photos.js',
  './js/part1/scenes1.js',
  './js/part1/scenes2.js',
  './js/part1/scenes3.js',
  './js/part1/scenes4.js',
  './js/part1/scenes5.js',
  './js/part1/scenes6.js',
  './js/part1/more4.js',
  './js/part1/more5.js',
  './js/part1/more6.js',
  './js/part1/shots1.js',
  './js/part1/shots2.js',
  './js/part1/shots3.js',
  './js/part1/shots4.js',
  './js/part1/shots5.js',
  './js/part1/shots6.js',
  './js/data.js',
  './js/data-docs.js',
  './js/docs.js',
  './js/hero.js',
  './js/data-toeic.js',
  './js/data-listening.js',
  './js/data-world.js',
  './js/data-voa.js',
  './js/data-read2.js',
  './js/data-talks.js',
  './js/data-gram2.js',
  './js/words/w5a.js',
  './js/words/w5b.js',
  './js/words/w6a.js',
  './js/words/w6b.js',
  './js/words/w6c.js',
  './js/words/w6d.js',
  './js/data-gram3.js',
  './js/data-read3.js',
  './js/data-talks2.js',
  './js/cloze.js',
  './js/words/index.js',
  './js/words/l2a.js',
  './js/words/l2b.js',
  './js/words/l3a.js',
  './js/words/l3b.js',
  './js/words/l3c.js',
  './js/words/l4a.js',
  './js/words/l4b.js',
  './js/words/l4c.js',
  './js/words/l5a.js',
  './js/words/l5b.js',
  './js/words/v2a.js',
  './js/coins.js',
  './js/store.js',
  './js/srs.js',
  './js/quiz.js',
  './js/tests.js',
  './js/speech.js',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('eng-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.url.startsWith(self.registration.scope + 'pics/')) {
    e.respondWith(caches.open(PICS).then(async (cache) => {
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    }));
    return;
  }
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const key = req.mode === 'navigate' ? (req.url.startsWith(self.registration.scope + 'garden') ? './garden/index.html' : './index.html') : req;
      const cached = await cache.match(key, { ignoreSearch: true });
      if (cached) return cached;
      const res = await fetch(req);
      if (res.ok) cache.put(key, res.clone());
      return res;
    })
  );
});
