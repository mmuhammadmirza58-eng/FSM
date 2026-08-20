/**
 * NebulaStudy — Service Worker
 * Provides offline caching (Cache-first for assets, Network-first for pages).
 * This makes NebulaStudy installable as a PWA on Android and Windows.
 */

const CACHE_NAME = 'nebulastudy-v1';

// Static assets to pre-cache on install
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/pages/login.html',
  '/pages/notebook.html',
  '/pages/flashcards.html',
  '/assets/css/main.css',
  '/assets/css/blackhole.css',
  '/assets/css/auth.css',
  '/assets/css/flashcards.css',
  '/assets/css/notebook.css',
  '/assets/css/pomodoro.css',
  '/assets/css/ai-generator.css',
  '/assets/css/mathkeyboard.css',
  '/assets/js/performance.js',
  '/assets/js/blackhole.js',
  '/assets/js/main.js',
  '/assets/js/auth.js',
  '/assets/js/flashcards.js',
  '/assets/js/notebook.js',
  '/assets/js/pomodoro.js',
  '/assets/js/ai-generator.js',
  '/assets/js/mathkeyboard.js',
  '/assets/js/security.js',
  '/manifest.json',
];

// ─── INSTALL: pre-cache all static assets ────────────────────
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

// ─── ACTIVATE: clean up old caches ───────────────────────────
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

// ─── FETCH: cache-first for assets, network-first for nav ────
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET and cross-origin requests
  if (request.method !== 'GET') return;
  if (url.origin !== self.location.origin) return;

  // Navigation requests (HTML pages) — Network-first
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          return response;
        })
        .catch(() => caches.match(request).then(r => r || caches.match('/index.html')))
    );
    return;
  }

  // Static assets (CSS, JS, fonts, images) — Cache-first
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (!response || response.status !== 200 || response.type === 'opaque') {
          return response;
        }
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        return response;
      });
    })
  );
});
