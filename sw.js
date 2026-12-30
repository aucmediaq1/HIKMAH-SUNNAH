// Selalu ambil versi terbaru dari internet; bila tidak ada koneksi, pakai salinan terakhir
const K = 'hikmah-1', INTI = ['./', 'app.css', 'app.js', 'data.js', 'rujukan.js', 'jenama.js', 'foto.js', 'ikon.svg'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(K).then(c => c.addAll(INTI))); });
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !/^https?:/.test(e.request.url) || /\.mp4$/.test(new URL(e.request.url).pathname)) return;
  if (/\/(suara|mahir)\/[^/]+\.mp3$/.test(new URL(e.request.url).pathname)) return e.respondWith(suara(e.request));
  const sendiri = new URL(e.request.url).origin === location.origin;
  e.respondWith(fetch(e.request, sendiri ? {cache:'no-cache'} : {}).then(r => { if (r.ok) { const s = r.clone(); caches.open(K).then(c => c.put(e.request, s)); } return r; }).catch(async () => await caches.match(e.request, {ignoreSearch:sendiri}) || Response.error()));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.openWindow('./')); });
// Rekaman yang pernah diputar disimpan, jadi bisa didengarkan lagi tanpa internet. Pemutar meminta potongan (Range), maka dijawab dari berkas utuh.
async function suara(m) {
  const c = await caches.open('hikmah-suara'), u = m.url.split('?')[0]; let r = await c.match(u);
  const segar = fetch(u, {cache:'no-cache'}).then(async b => { if (b.status === 200) await c.put(u, b.clone()); return b; });
  if (r) segar.catch(() => {}); else { r = await segar; if (r.status !== 200) return r; }
  const isi = await r.arrayBuffer(), n = isi.byteLength, p = /bytes=(\d*)-(\d*)/.exec(m.headers.get('range') || ''), jenis = {'Content-Type':'audio/mpeg', 'Accept-Ranges':'bytes'};
  if (!p) return new Response(isi, {headers:{...jenis, 'Content-Length':n}});
  const a = p[1] ? +p[1] : Math.max(0, n - +p[2]), z = p[1] && p[2] ? Math.min(+p[2], n - 1) : n - 1;
  if (a >= n) return new Response(null, {status:416, headers:{'Content-Range':`bytes */${n}`}});
  return new Response(isi.slice(a, z + 1), {status:206, headers:{...jenis, 'Content-Length':z - a + 1, 'Content-Range':`bytes ${a}-${z}/${n}`}});
}
