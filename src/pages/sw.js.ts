import type { APIRoute } from 'astro';

const CORE_PATHS = [
  './',
  './index.html',
  './en/index.html',
  './axis/index.html',
  './en/axis/index.html',
  './lineage/index.html',
  './en/lineage/index.html',
  './math/index.html',
  './en/math/index.html',
  './orgs/index.html',
  './en/orgs/index.html',
  './stats/index.html',
  './en/stats/index.html',
  './manifest.webmanifest',
  './favicon.svg',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './og.png',
  './data/events.json',
  './data/events.csv',
  './feed.xml',
  './en/feed.xml',
  './sitemap.xml',
  './robots.txt',
];

export const GET: APIRoute = () => {
  const buildId = new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14);
  const body = `/* AI Timeline service worker — generated at build time */
const VERSION = 'ai-timeline-${buildId}';
const CORE = ${JSON.stringify(CORE_PATHS)};
const SCOPE = self.registration.scope;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(VERSION);
      await Promise.allSettled(
        CORE.map(async (path) => {
          const href = new URL(path, SCOPE).href;
          try {
            const res = await fetch(new Request(href, { cache: 'reload' }));
            if (res && res.ok) await cache.put(new Request(href), res.clone());
          } catch (err) {}
        })
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.indexOf('ai-timeline-') === 0 && key !== VERSION)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

async function fallbackDocument(cache, url) {
  const direct = await cache.match(new Request(url.origin + url.pathname), { ignoreSearch: true });
  if (direct) return direct;
  const isEn = /\\/en(\\/|$)/.test(url.pathname);
  const fallbackPath = isEn ? './en/index.html' : './index.html';
  const fallback = await cache.match(new URL(fallbackPath, SCOPE).href);
  if (fallback) return fallback;
  return new Response(
    '<!doctype html><meta charset="utf-8"><title>Offline</title><p>Offline — reopen AI Timeline once online.</p>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try {
    url = new URL(req.url);
  } catch (err) {
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (url.pathname.slice(-6) === '/sw.js') return;

  const accept = req.headers.get('accept') || '';
  const isNavigate = req.mode === 'navigate' || accept.indexOf('text/html') !== -1;

  if (isNavigate) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(VERSION);
        try {
          const fresh = await fetch(req);
          if (fresh && fresh.ok) {
            const clean = new Request(url.origin + url.pathname);
            cache.put(clean, fresh.clone()).catch(function () {});
          }
          return fresh;
        } catch (err) {
          const cached = await cache.match(req, { ignoreSearch: true });
          if (cached) return cached;
          return fallbackDocument(cache, url);
        }
      })()
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(VERSION);
      const cached = await cache.match(req, { ignoreSearch: true });
      if (cached) return cached;
      try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok) cache.put(req, fresh.clone()).catch(function () {});
        return fresh;
      } catch (err) {
        return new Response('Offline', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      }
    })()
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
`;
  return new Response(body, {
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  });
};
