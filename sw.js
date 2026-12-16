/* Service worker приложения: кеширует интерфейс, чтобы он открывался мгновенно и без сети. Данные CRM кеширует сама CRM (localStorage). */
const V = 'dvcrm-app-v11', FILES = ['./', './index.html', './manifest.webmanifest', './config.js', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const nav = r.mode === 'navigate' || /\/(index\.html)?$/.test(new URL(r.url).pathname);
  e.respondWith(caches.open(V).then(c => c.match(r, { ignoreSearch: true }).then(hit => {
    const net = fetch(r).then(res => { if (res && res.ok) c.put(r, res.clone()); return res; });
    // страница: сеть в приоритете (быстро получаем свежую версию), при слабой сети через 3 с — из кеша; остальное: из кеша, в фоне обновляем
    if (nav) return Promise.race([net.catch(() => hit), new Promise(res => setTimeout(() => res(hit), 3000))]).then(x => x || net);
    return hit || net;
  })));
});
