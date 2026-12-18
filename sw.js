/* =========================================================
   まなびクエスト - オフライン対応 Service Worker (PWA)
   ========================================================= */

const CACHE_NAME = "manabi-quest-pwa-v6";
const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./effects.js",
  "./app.js",
  "./manifest.json",
  "./data/pedagogy.js",
  "./data/question-banks.js",
  "./data/curriculum.js",
  "./data/gamification.js",
  "./assets/icon.svg",
  "./assets/icon-512.jpg",
  "./assets/islands/math_3d.jpg",
  "./assets/islands/math_real.jpg",
  "./assets/islands/japanese_3d.jpg",
  "./assets/islands/japanese_real.jpg",
  "./assets/islands/science_3d.jpg",
  "./assets/islands/science_real.jpg",
  "./assets/islands/social_3d.jpg",
  "./assets/islands/social_real.jpg",
  "./assets/islands/english_3d.jpg",
  "./assets/islands/english_real.jpg",
  "./assets/islands/boss_fortress.jpg"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.allSettled(PRECACHE_ASSETS.map(url => cache.add(url)))
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  const isImage = /\.(jpg|jpeg|png|svg|webp|gif)$/i.test(url.pathname);

  if (isImage) {
    event.respondWith(
      caches.match(event.request).then(cached => {
        if (cached) return cached;
        return fetch(event.request).then(res => {
          if (res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(c => c.put(event.request, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  // HTML/JS/CSSは常にネットワーク優先（オンライン時は即最新版を取得、オフライン時のみキャッシュ利用）
  event.respondWith(
    fetch(event.request)
      .then(res => {
        if (res && res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request).then(c => c || caches.match("./index.html")))
  );
});
