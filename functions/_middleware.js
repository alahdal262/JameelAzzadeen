// Cloudflare Pages edge layer for gamilazzdeen.com (2026-12-19).
// The static site (dist/) is served by Pages; the API and database run on the Oracle server and are reached
// through API_ORIGIN. This middleware reproduces what server/index.mjs did in front of the SPA:
//   /api/*                      -> proxied to API_ORIGIN (same method, headers, body; JSON errors pass through)
//   /category*, /tag*           -> 301 /articles (old WordPress links)
//   /articles/<slug>            -> index.html with the article's title/description/OG tags (server/seo.mjs)
//   /articles/<legacy id>       -> 301 /articles/<slug>
//   unknown paths               -> the SPA (it renders its 404 view) with HTTP 404, so crawlers don't index junk
import { renderArticleHtml } from '../server/seo.mjs';

const API_ORIGIN = 'https://api.gamilazzdeen.com';
const PUBLIC_ORIGIN = 'https://gamilazzdeen.com';

const KNOWN_APP_PATHS = new Set([
  '/', '/about', '/gallery', '/videos', '/twitter', '/facebook', '/testimonials', '/articles', '/login', '/dashboard',
]);
const isKnownAppPath = (p) => KNOWN_APP_PATHS.has(p) || p.startsWith('/articles/') || p.startsWith('/dashboard/');

function proxyToApi(request, url) {
  const headers = new Headers(request.headers);
  headers.set('X-Forwarded-Host', url.host);
  headers.delete('host');
  const init = { method: request.method, headers, redirect: 'manual' };
  if (request.method !== 'GET' && request.method !== 'HEAD') init.body = request.body;
  return fetch(API_ORIGIN + url.pathname + url.search, init);
}

async function articles(ctx) {
  // 60 s edge cache: one origin call per minute per location, not one per article view.
  const cache = caches.default;
  const key = new Request(API_ORIGIN + '/api/collections/articles?edge-cache=1');
  let res = await cache.match(key);
  if (!res) {
    res = await fetch(API_ORIGIN + '/api/collections/articles');
    if (!res.ok) throw new Error('articles ' + res.status);
    res = new Response(res.body, res);
    res.headers.set('Cache-Control', 'public, max-age=60');
    ctx.waitUntil(cache.put(key, res.clone()));
  }
  return (await res.json()).items || [];
}

async function indexHtml(ctx, url) {
  const r = await ctx.env.ASSETS.fetch(new Request(new URL('/index.html', url)));
  return r.text();
}

export async function onRequest(ctx) {
  const { request } = ctx;
  const url = new URL(request.url);
  const raw = url.pathname;

  if (raw === '/api' || raw.startsWith('/api/')) return proxyToApi(request, url);

  const isRead = request.method === 'GET' || request.method === 'HEAD';
  let decoded = null;
  try { decoded = decodeURIComponent(raw); } catch { /* malformed: falls to the SPA 404 below */ }

  if (isRead && decoded !== null) {
    if (decoded === '/category' || decoded.startsWith('/category/') || decoded === '/tag' || decoded.startsWith('/tag/')) {
      return Response.redirect(new URL('/articles', url).toString(), 301);
    }
    const m = /^\/articles\/([^/]+)$/.exec(decoded);
    if (m) {
      const key = m[1];
      try {
        const list = await articles(ctx);
        const bySlug = list.find((a) => a && a.slug === key);
        if (bySlug) {
          const html = renderArticleHtml(await indexHtml(ctx, url), bySlug, PUBLIC_ORIGIN);
          return new Response(request.method === 'HEAD' ? null : html, {
            status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' },
          });
        }
        const byId = list.find((a) => a && String(a.id) === key);
        if (byId && byId.slug && byId.slug !== key) {
          return Response.redirect(new URL('/articles/' + encodeURIComponent(byId.slug), url).toString(), 301);
        }
      } catch (err) {
        console.warn('[articles] lookup failed: ' + err.message); // the plain SPA still renders the article
      }
    }
  }

  const res = await ctx.next();
  if (isRead && res.status === 200 && (res.headers.get('content-type') || '').includes('text/html')) {
    const known = decoded !== null && isKnownAppPath(decoded);
    const h = new Headers(res.headers);
    h.set('Cache-Control', 'no-cache');
    return new Response(res.body, { status: known || raw === '/index.html' ? 200 : 404, headers: h });
  }
  return res;
}
