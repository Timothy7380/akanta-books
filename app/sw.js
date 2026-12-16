/* Akanta Books offline support: network first, cached copy when offline */
const CACHE = 'akanta-v2';
const CORE = ['./', './index.html'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const CDN = /^(https:\/\/(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|www\.gstatic\.com\/firebasejs|fonts\.googleapis\.com|fonts\.gstatic\.com))/;
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.pathname.startsWith('/__/') || /firestore|identitytoolkit|securetoken|googleapis\.com\/(?!css)|firebaseinstallations|firebasevertexai|firebaseml|emailjs/.test(u.host + u.pathname) && !CDN.test(r.url)) return;
  const same = u.origin === self.location.origin; if (!same && !CDN.test(r.url)) return;
  e.respondWith(fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: same && r.mode === 'navigate' }).then(m => m || (r.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
