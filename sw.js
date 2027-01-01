const CACHE_NAME = 'cal-islam-2027-v1';

const PRECACHE_ASSETS = [
  '/cal_islam/',
  '/cal_islam/index.html',
  '/cal_islam/manifest.json',
  '/cal_islam/icon-192.png',
  '/cal_islam/icon-512.png',
  '/cal_islam/og-kalender-2027.jpg'
];

// Install: simpan aset utama & ikon PWA ke dalam cache
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activate: buang cache versi lama
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Fetch: guna cache dahulu, jika tiada baru ambil dari rangkaian
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  // Abaikan skrip luar seperti GTM/Google Analytics supaya tidak mengganggu penjejakan
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;

      return fetch(event.request).then((response) => {
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      }).catch(() => {
        // Fallback offline untuk navigasi halaman
        if (event.request.mode === 'navigate') {
          return caches.match('/cal_islam/index.html');
        }
      });
    })
  );
});
