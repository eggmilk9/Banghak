const C='bangak-v5';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','app.js','words.js','books.js','manifest.json'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bangak-')&&x!==C).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>e.request.url.startsWith(self.location.origin)&&e.respondWith(fetch(e.request).catch(()=>caches.match(e.request))));
