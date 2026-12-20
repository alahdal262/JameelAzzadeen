// fx.ts — site-wide motion layer (no component changes needed).
//
//  * reveal:  cards, headings and images rise and fade in as they scroll into view
//             (staggered), including items added later ("show more", route changes).
//  * edge:    a soft light travels round the edge of every photo frame while it is
//             on screen; large framed photos also drift (slow Ken Burns zoom).
//  * shine:   filled buttons get a light sweep every few seconds and a glow on hover.
//
// Everything is marked with data-* attributes (React never resets those on
// re-render, unlike className), CSS lives in fx.css, and all of it is switched
// off for visitors who ask their device to reduce motion.

const CARD_SEL =
  'article, blockquote, [class*="rounded-2xl"], [class*="rounded-3xl"], [class*="rounded-[2"]';
const HEAD_SEL = 'main h2, main h3, section h2, section h3';
const SKIP_SEL = '[data-hero], header, nav, .fixed, [role="dialog"], [aria-modal="true"], iframe, twitter-widget';

const reduceMq = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

let revealIo: IntersectionObserver | null = null;
let visIo: IntersectionObserver | null = null;
let mo: MutationObserver | null = null;
let scanTimer = 0;
let batchDelay = 0;
let batchTimer = 0;

const inFlow = (el: Element) => {
  const p = getComputedStyle(el).position;
  return p === 'static' || p === 'relative';
};

const skipped = (el: Element) => !!el.closest(SKIP_SEL);

const hasOwnOpacity = (el: Element) => /(^|\s)(group-hover:)?opacity-/.test(el.getAttribute('class') || '');

// Carousel slides (horizontal tracks) keep their own motion; hiding them until
// they slide in would look like flicker.
const isSlide = (el: Element) => !!el.closest('[class*="shrink-0"], [class*="min-w-["], [class*="snap-"]');

function markReveal(el: HTMLElement) {
  if (el.dataset.fx) return;
  el.dataset.fx = 'pre';
  revealIo!.observe(el);
}

function onReveal(entries: IntersectionObserverEntry[]) {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    const el = e.target as HTMLElement;
    revealIo!.unobserve(el);
    el.style.setProperty('--fx-delay', `${Math.min(batchDelay, 480)}ms`);
    batchDelay += 70;
    el.dataset.fx = 'in';
    const done = () => {
      el.removeAttribute('data-fx');
      el.style.removeProperty('--fx-delay');
    };
    el.addEventListener('animationend', done, { once: true });
    window.setTimeout(done, 2000); // safety: never leave anything hidden
  }
  window.clearTimeout(batchTimer);
  batchTimer = window.setTimeout(() => (batchDelay = 0), 120);
}

function onVisible(entries: IntersectionObserverEntry[]) {
  for (const e of entries) {
    const el = e.target as HTMLElement;
    if (e.isIntersecting) el.dataset.fxVis = '';
    else el.removeAttribute('data-fx-vis');
  }
}

function markEdge(img: HTMLImageElement) {
  const frame = img.parentElement;
  if (!frame || frame.dataset.fxEdge !== undefined || skipped(frame)) return;
  const fr = frame.getBoundingClientRect();
  const ir = img.getBoundingClientRect();
  if (ir.width < 120 || ir.height < 90) return;
  // Only when the parent is the photo's own frame (same box), so the light
  // follows the photo, not a whole card.
  if (Math.abs(fr.width - ir.width) > 6 || Math.abs(fr.height - ir.height) > 6) return;
  const cs = getComputedStyle(frame);
  frame.dataset.fxEdge = cs.position === 'static' ? 'rel' : '';
  if (cs.overflow === 'hidden' && ir.width >= 280 && !/transition|scale-/.test(img.getAttribute('class') || '')) {
    frame.dataset.fxDrift = '';
  }
  visIo!.observe(frame);
}

function markShine(el: HTMLElement) {
  if (el.dataset.fxBtn !== undefined || skipped(el)) return;
  const cs = getComputedStyle(el);
  const r = el.getBoundingClientRect();
  if (r.height < 30 || r.height > 90 || r.width > 520 || r.width < 60) return;
  const filled =
    cs.backgroundImage.includes('gradient') ||
    (() => {
      const m = cs.backgroundColor.match(/rgba?\(([^)]+)\)/);
      if (!m) return false;
      const parts = m[1].split(',').map(s => parseFloat(s));
      return (parts.length < 4 || parts[3] > 0.5) && !(parts[0] === 0 && parts[1] === 0 && parts[2] === 0 && parts[3] === 0);
    })();
  if (!filled || parseFloat(cs.borderTopLeftRadius) < 6) return;
  el.dataset.fxBtn = cs.position === 'static' ? 'rel' : '';
  visIo!.observe(el);
}

function scan() {
  const root = document.getElementById('root');
  if (!root || !revealIo) return;

  // Outermost cards reveal as one piece; headings and photos outside cards reveal on their own.
  const cards = Array.from(root.querySelectorAll<HTMLElement>(CARD_SEL)).filter(
    el => !skipped(el) && inFlow(el) && !hasOwnOpacity(el) && !isSlide(el),
  );
  const cardSet = new Set(cards);
  const outer = cards.filter(el => {
    for (let p = el.parentElement; p && p !== root; p = p.parentElement) if (cardSet.has(p)) return false;
    return true;
  });
  const insideCard = (el: Element) => outer.some(c => c !== el && c.contains(el));

  for (const el of outer) markReveal(el);
  root.querySelectorAll<HTMLElement>(HEAD_SEL).forEach(h => {
    if (!skipped(h) && !insideCard(h) && !hasOwnOpacity(h) && !isSlide(h)) markReveal(h);
  });
  root.querySelectorAll<HTMLElement>('section p, section ul, section blockquote').forEach(p => {
    if ((p.textContent || '').trim().length < 40) return;
    if (!skipped(p) && !insideCard(p) && !hasOwnOpacity(p) && !isSlide(p) && inFlow(p) && !p.closest('[data-fx]')) markReveal(p);
  });

  root.querySelectorAll<HTMLImageElement>('img').forEach(img => {
    if (skipped(img)) return;
    if (img.complete) markEdge(img);
    else img.addEventListener('load', () => markEdge(img), { once: true });
    if (!insideCard(img) && !isSlide(img) && inFlow(img) && !hasOwnOpacity(img) && img.getBoundingClientRect().width >= 120) markReveal(img);
  });

  root.querySelectorAll<HTMLElement>('button, a').forEach(markShine);
}

const scheduleScan = () => {
  window.clearTimeout(scanTimer);
  scanTimer = window.setTimeout(scan, 160);
};

function start() {
  if (revealIo) return;
  revealIo = new IntersectionObserver(onReveal, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  visIo = new IntersectionObserver(onVisible, { threshold: 0 });
  mo = new MutationObserver(scheduleScan);
  mo.observe(document.getElementById('root') || document.body, { childList: true, subtree: true });
  window.addEventListener('resize', scheduleScan, { passive: true });
  scheduleScan();
}

export function initFx() {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
  const html = document.documentElement;
  // Older Safari (< 16.4) cannot animate a registered angle; use the sweep fallback there.
  if (!(window.CSS && 'registerProperty' in window.CSS)) html.dataset.fxNoprop = '';
  // "Reduce motion" on the device: keep a gentle fade, drop movement and looping light.
  const apply = () => {
    if (reduceMq?.matches) html.dataset.fxCalm = '';
    else html.removeAttribute('data-fx-calm');
    start();
  };
  apply();
  reduceMq?.addEventListener?.('change', apply);
}
