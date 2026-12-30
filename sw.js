// Naikkan VERSI setiap kali kotak.js, bt.js, atau isi folder lib/ berubah
const VERSI = 'resi-v12';
const ISI = [
 "./",
 "manifest.webmanifest",
 "kotak.js",
 "bt.js",
 "lib/qrcode.js",
 "icon-192.png",
 "icon-512.png",
 "lib/barlow-latin-400-normal.woff2",
 "lib/barlow-latin-600-normal.woff2",
 "lib/barlow-latin-700-normal.woff2",
 "lib/noto-sans-latin-400-normal.woff2",
 "lib/noto-sans-latin-700-normal.woff2",
 "lib/ocr-ind.js",
 "lib/ocr-worker.js",
 "lib/pdf.min.js",
 "lib/pdf.worker.min.js",
 "lib/tesseract-core-simd-lstm.wasm.js",
 "lib/tesseract.min.js"
];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSI).then(c => c.addAll(ISI)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('resi-') && x !== VERSI).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  if (e.request.method === 'POST' && u.pathname.endsWith('/bagikan')) {   // diterima dari menu Bagikan
    e.respondWith((async () => {
      const f = (await e.request.formData()).getAll('file');
      await caches.delete('dibagikan');
      const c = await caches.open('dibagikan');
      await Promise.all(f.map((x, i) => c.put('./dibagikan-' + i, new Response(x, { headers: { 'content-type': x.type } }))));
      return Response.redirect('./?dibagikan=1', 303);
    })());
    return;
  }
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate') {   // halaman: versi terbaru dulu, simpanan kalau offline
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const s = r.clone(); caches.open(VERSI).then(c => c.put('./', s)); } return r; }).catch(() => caches.match('./')));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
