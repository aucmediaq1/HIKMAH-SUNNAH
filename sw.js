// Selalu ambil versi terbaru dari internet; bila tidak ada koneksi, pakai salinan terakhir
const K = 'hikmah-1', INTI = ['./', 'app.css', 'app.js', 'data.js', 'rujukan.js', 'jenama.js', 'foto.js', 'ikon.svg'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(K).then(c => c.addAll(INTI))); });
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !/^https?:/.test(e.request.url) || /\.mp[34]$/.test(new URL(e.request.url).pathname)) return;
  const sendiri = new URL(e.request.url).origin === location.origin;
  e.respondWith(fetch(e.request, sendiri ? {cache:'no-cache'} : {}).then(r => { if (r.ok) { const s = r.clone(); caches.open(K).then(c => c.put(e.request, s)); } return r; }).catch(async () => await caches.match(e.request, {ignoreSearch:sendiri}) || Response.error()));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.openWindow('./')); });
