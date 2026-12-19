// Crawler-visible content for gamilazzdeen.com (search engines and AI assistants).
//
// The site is a React SPA: without this, every page reaches a crawler as an empty
// <div id="root"></div>. The Pages middleware uses these pure helpers to put the
// real page content (bio, articles, videos, tributes, links) into #root, plus
// per-page <title>/description/canonical, JSON-LD structured data, and to serve
// /sitemap.xml, /robots.txt, /llms.txt and /llms-full.txt.
// React's createRoot replaces #root on start, so visitors see the normal app.
//
// No I/O here: callers pass the template and the API collections.

import { escapeHtml, absoluteImageUrl } from './seo.mjs';

export const ORIGIN = 'https://gamilazzdeen.com';
const PORTRAIT = `${ORIGIN}/gamil.jpg`;

export const PERSON = {
  nameAr: 'جميل محمود عزالدين',
  shortAr: 'جميل عزالدين',
  nameEn: 'Gamil Mahmoud Azzdeen',
  alternate: ['جميل عزالدين', 'جميل عز الدين', 'جميل محمود عز الدين', 'Gamil Azzdeen', 'Jamil Ezzaddin', 'Jamil Azzaddin', 'Gamil Ezzdeen'],
  jobAr: 'رئيس قطاع التلفزيون في الفضائية اليمنية',
  rankAr: 'عميد في التوجيه المعنوي',
  employer: 'الفضائية اليمنية',
  sameAs: [
    'https://twitter.com/gamilaz1',
    'https://x.com/gamilaz1',
    'https://www.facebook.com/jamilez2015',
    'https://www.youtube.com/channel/UC6w3x_g5oIPabiTR4BOsGXw',
  ],
};

const BIO = [
  'جميل عزالدين ليس اسماً عابراً في الإعلام اليمني، بل هو ذاكرة حية ارتبطت بأحداث مصيرية في تاريخ اليمن الحديث.',
  'بدأ مسيرته كمذيع لامع يمتلك صوتاً جهورياً وحضوراً طاغياً، وتدرج في المناصب حتى وصل إلى رئاسة قطاع التلفزيون في الفضائية اليمنية، بالإضافة إلى دوره الوطني كعميد في التوجيه المعنوي.',
  'يمتلك خامة صوتية فريدة جعلته المعلق الرسمي لأهم الأحداث الوطنية، وحاز على العديد من الدروع والأوسمة تقديراً لدوره في تعزيز الوعي الوطني، ومن خلال برامجه الميدانية يظل قريباً من هموم المواطن وتطلعاته.',
];

const SUMMARY =
  'الموقع الرسمي للإعلامي جميل محمود عزالدين، رئيس قطاع التلفزيون في الفضائية اليمنية وعميد في التوجيه المعنوي: سيرته، مقالاته، فيديوهاته، صوره، وما كُتب عنه.';

// Page table for the SPA's routes (login/dashboard are private and noindex).
export const PAGES = {
  '/': { title: 'جميل عزالدين | الموقع الرسمي للإعلامي جميل محمود عزالدين', h1: 'جميل محمود عزالدين', desc: SUMMARY },
  '/about': { title: 'من هو جميل عزالدين؟ السيرة الذاتية | جميل عزالدين', h1: 'من هو جميل عزالدين', desc: 'السيرة الذاتية للإعلامي جميل محمود عزالدين: مذيع ورئيس قطاع التلفزيون في الفضائية اليمنية وعميد في التوجيه المعنوي، ومسيرته في الإعلام اليمني.' },
  '/articles': { title: 'مقالات جميل عزالدين | جميل عزالدين', h1: 'مقالات جميل عزالدين', desc: 'كل مقالات الإعلامي جميل محمود عزالدين في السياسة والوطن والشأن اليمني.' },
  '/videos': { title: 'فيديوهات جميل عزالدين | جميل عزالدين', h1: 'فيديوهات جميل عزالدين', desc: 'فيديوهات وقصائد ورسائل الإعلامي جميل محمود عزالدين على يوتيوب.' },
  '/gallery': { title: 'مكتبة صور جميل عزالدين | جميل عزالدين', h1: 'مكتبة الصور', desc: 'صور من مسيرة الإعلامي جميل محمود عزالدين: لقاءات وتكريمات وجولات ميدانية.' },
  '/twitter': { title: 'تغريدات جميل عزالدين على X | جميل عزالدين', h1: 'تغريدات جميل عزالدين', desc: 'أحدث تغريدات الإعلامي جميل محمود عزالدين على منصة X (تويتر) @gamilaz1.' },
  '/facebook': { title: 'جميل عزالدين على فيسبوك | جميل عزالدين', h1: 'جميل عزالدين على فيسبوك', desc: 'منشورات الإعلامي جميل محمود عزالدين على صفحته الرسمية في فيسبوك.' },
  '/testimonials': { title: 'ماذا قيل عن جميل عزالدين | جميل عزالدين', h1: 'ماذا قيل عن جميل عزالدين', desc: 'شهادات وآراء ومنشورات من شخصيات ومتابعين عن الإعلامي جميل محمود عزالدين.' },
};
const NAV = [
  ['/', 'الرئيسية'], ['/about', 'من هو جميل عزالدين'], ['/articles', 'المقالات'], ['/videos', 'فيديوهات'],
  ['/gallery', 'مكتبة الصور'], ['/twitter', 'تغريدات'], ['/facebook', 'فيسبوك'], ['/testimonials', 'قالوا عنه'],
];

// ── helpers ──────────────────────────────────────────────────────────────────
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const latinDigits = (s) => String(s || '').replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d))).replace(/[\u200e\u200f]/g, '');

// "١٠‏/١٢‏/٢٠٢٥" (day/month/year) -> "2025-12-10"
export function isoDate(value) {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(latinDigits(value).trim());
  if (!m) return null;
  const [, d, mo, y] = m;
  return `${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`;
}

export const plainText = (html) =>
  String(html || '')
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h\d|li|blockquote)>/gi, '\n')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n\n')
    .trim();

const clip = (s, n) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s);
const esc = escapeHtml;
const articleUrl = (a) => `${ORIGIN}/articles/${encodeURIComponent(a.slug)}`;
const cleanTitle = (t) => String(t || '').replace(/\s+/g, ' ').trim();

// Article bodies come from the admin editor: keep only plain text structure.
function safeArticleHtml(html) {
  return plainText(html)
    .split(/\n{2,}|\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${esc(p)}</p>`)
    .join('\n');
}

const jsonLd = (obj) =>
  `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

// ── JSON-LD ──────────────────────────────────────────────────────────────────
function personLd() {
  return {
    '@type': 'Person',
    '@id': `${ORIGIN}/#person`,
    name: PERSON.nameAr,
    alternateName: [PERSON.nameEn, ...PERSON.alternate],
    url: `${ORIGIN}/`,
    image: PORTRAIT,
    description: BIO.join(' '),
    jobTitle: [PERSON.jobAr, PERSON.rankAr],
    worksFor: { '@type': 'Organization', name: PERSON.employer },
    nationality: { '@type': 'Country', name: 'اليمن' },
    knowsLanguage: 'ar',
    sameAs: PERSON.sameAs,
  };
}

function baseGraph(path, page) {
  const url = `${ORIGIN}${path}`;
  const graph = [
    {
      '@type': 'WebSite',
      '@id': `${ORIGIN}/#website`,
      url: `${ORIGIN}/`,
      name: 'جميل عزالدين',
      alternateName: 'Gamil Azzdeen',
      inLanguage: 'ar',
      publisher: { '@id': `${ORIGIN}/#person` },
    },
    personLd(),
    {
      '@type': path === '/' || path === '/about' ? 'ProfilePage' : 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: page.title,
      description: page.desc,
      inLanguage: 'ar',
      isPartOf: { '@id': `${ORIGIN}/#website` },
      about: { '@id': `${ORIGIN}/#person` },
      ...(path === '/' || path === '/about' ? { mainEntity: { '@id': `${ORIGIN}/#person` } } : {}),
    },
  ];
  if (path !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: page.h1, item: url },
      ],
    });
  }
  return graph;
}

function videosLd(videos) {
  return {
    '@type': 'ItemList',
    name: 'فيديوهات جميل عزالدين',
    itemListElement: videos.map((v, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'VideoObject',
        name: cleanTitle(v.title) || 'فيديو للإعلامي جميل عزالدين',
        description: `${cleanTitle(v.title)} — الإعلامي جميل محمود عزالدين`,
        thumbnailUrl: v.thumbnail || `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
        ...(isoDate(v.date) ? { uploadDate: isoDate(v.date) } : {}),
        contentUrl: v.url,
        embedUrl: `https://www.youtube.com/embed/${v.id}`,
        author: { '@id': `${ORIGIN}/#person` },
      },
    })),
  };
}

function articlesLd(articles) {
  return {
    '@type': 'ItemList',
    name: 'مقالات جميل عزالدين',
    itemListElement: articles.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: articleUrl(a), name: cleanTitle(a.title) })),
  };
}

function articleLd(a) {
  const date = isoDate(a.date);
  return {
    '@type': 'Article',
    '@id': `${articleUrl(a)}#article`,
    headline: clip(cleanTitle(a.title), 110),
    description: clip(plainText(a.excerpt || a.content), 300),
    inLanguage: 'ar',
    url: articleUrl(a),
    mainEntityOfPage: articleUrl(a),
    image: absoluteImageUrl(a.image, ORIGIN),
    ...(date ? { datePublished: date, dateModified: date } : {}),
    ...(a.category ? { articleSection: String(a.category).trim() } : {}),
    author: { '@id': `${ORIGIN}/#person` },
    publisher: { '@id': `${ORIGIN}/#person` },
    wordCount: plainText(a.content).split(/\s+/).filter(Boolean).length,
  };
}

// ── Visible content for #root ────────────────────────────────────────────────
const STYLE =
  'style="min-height:100vh;background:#020617;color:#cbd5e1;font-family:Tajawal,sans-serif;line-height:1.9;padding:96px 20px 64px;box-sizing:border-box"';

function navHtml() {
  return `<nav aria-label="أقسام الموقع"><ul style="display:flex;flex-wrap:wrap;gap:8px 18px;list-style:none;padding:0;margin:0 0 32px">${NAV.map(
    ([href, label]) => `<li><a href="${href}" style="color:#fcd34d">${esc(label)}</a></li>`,
  ).join('')}</ul></nav>`;
}

function articlesListHtml(articles) {
  if (!articles.length) return '';
  return `<section><h2>مقالات جميل عزالدين</h2><ul>${articles
    .map((a) => {
      const d = isoDate(a.date);
      return `<li><a href="/articles/${encodeURIComponent(a.slug)}" style="color:#fcd34d">${esc(cleanTitle(a.title))}</a>${d ? ` <time datetime="${d}">${esc(latinDigits(a.date))}</time>` : ''}<p>${esc(clip(plainText(a.excerpt || a.content), 220))}</p></li>`;
    })
    .join('')}</ul></section>`;
}

function videosListHtml(videos) {
  if (!videos.length) return '';
  return `<section><h2>فيديوهات جميل عزالدين</h2><ul>${videos
    .map((v) => `<li><a href="${esc(v.url)}" rel="noopener" style="color:#fcd34d">${esc(cleanTitle(v.title) || 'فيديو')}</a></li>`)
    .join('')}</ul></section>`;
}

function momentsHtml(moments) {
  if (!moments.length) return '';
  return `<section><h2>محطات من مسيرة جميل عزالدين</h2><ul>${moments
    .map((m) => `<li>${esc(String(m.year || '').trim())}: ${esc(String(m.label || '').trim())}</li>`)
    .join('')}</ul></section>`;
}

function tributesHtml(tributes) {
  if (!tributes.length) return '';
  return `<section><h2>ماذا قيل عن جميل عزالدين</h2>${tributes
    .map((t) => `<blockquote><p>${esc(clip(t.text, 420))}</p><footer>— ${esc(t.author)}${t.source ? `، ${esc(t.source)}` : ''}</footer></blockquote>`)
    .join('')}</section>`;
}

function socialHtml() {
  const links = [
    ['https://twitter.com/gamilaz1', 'جميل عزالدين على X (تويتر) @gamilaz1'],
    ['https://www.facebook.com/jamilez2015', 'جميل عزالدين على فيسبوك'],
    ['https://www.youtube.com/channel/UC6w3x_g5oIPabiTR4BOsGXw', 'قناة جميل عزالدين على يوتيوب'],
  ];
  return `<section><h2>حسابات جميل عزالدين الرسمية</h2><ul>${links
    .map(([u, l]) => `<li><a href="${u}" rel="me noopener" style="color:#fcd34d">${esc(l)}</a></li>`)
    .join('')}</ul></section>`;
}

function bioHtml() {
  return `<section><h2>من هو جميل عزالدين؟</h2>${BIO.map((p) => `<p>${esc(p)}</p>`).join('')}<ul><li>الاسم: ${esc(PERSON.nameAr)} (${esc(PERSON.nameEn)})</li><li>المنصب: ${esc(PERSON.jobAr)}</li><li>الرتبة: ${esc(PERSON.rankAr)}</li><li>البلد: اليمن</li></ul></section>`;
}

function rootHtml(path, page, data) {
  const { articles, videos, moments, tributes } = data;
  const parts = [navHtml(), `<h1 style="color:#f8fafc">${esc(page.h1)}</h1>`, `<p>${esc(page.desc)}</p>`];
  switch (path) {
    case '/about': parts.push(bioHtml(), momentsHtml(moments), socialHtml()); break;
    case '/articles': parts.push(articlesListHtml(articles)); break;
    case '/videos': parts.push(videosListHtml(videos)); break;
    case '/gallery': parts.push(momentsHtml(moments)); break;
    case '/twitter': case '/facebook': parts.push(socialHtml()); break;
    case '/testimonials': parts.push(tributesHtml(tributes)); break;
    default: parts.push(bioHtml(), articlesListHtml(articles), videosListHtml(videos), momentsHtml(moments), tributesHtml(tributes.slice(0, 4)), socialHtml());
  }
  return `<main ${STYLE}><div style="max-width:960px;margin:0 auto">${parts.join('\n')}</div></main>`;
}

function articleRootHtml(a) {
  const d = isoDate(a.date);
  return `<main ${STYLE}><div style="max-width:820px;margin:0 auto">${navHtml()}<article><h1 style="color:#f8fafc">${esc(cleanTitle(a.title))}</h1><p>بقلم <a href="/about" style="color:#fcd34d">${esc(PERSON.nameAr)}</a>${d ? ` · <time datetime="${d}">${esc(latinDigits(a.date))}</time>` : ''}${a.category ? ` · ${esc(String(a.category).trim())}` : ''}</p>${safeArticleHtml(a.content || a.excerpt)}</article><p><a href="/articles" style="color:#fcd34d">كل المقالات</a></p></div></main>`;
}

// ── Head patching ────────────────────────────────────────────────────────────
const EXTRA_HEAD = (robots) => `
    <meta name="robots" content="${robots}" />
    <meta name="author" content="${PERSON.nameAr}" />
    <meta property="og:site_name" content="جميل عزالدين" />
    <meta property="og:locale" content="ar_AR" />
    <meta name="twitter:site" content="@gamilaz1" />
    <meta name="twitter:creator" content="@gamilaz1" />
    <link rel="alternate" type="text/plain" title="llms.txt" href="${ORIGIN}/llms.txt" />
    <link rel="sitemap" type="application/xml" href="${ORIGIN}/sitemap.xml" />`;

function patchHead(html, { title, desc, url, robots, ld }) {
  const replaceAttr = (h, re, v) => h.replace(re, (_m, a, b) => `${a}${v}${b}`);
  let out = html;
  if (title) {
    out = out.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`);
    out = replaceAttr(out, /(<meta property="og:title" content=")[^"]*(")/, esc(title));
    out = replaceAttr(out, /(<meta property="twitter:title" content=")[^"]*(")/, esc(title));
  }
  if (desc) {
    out = replaceAttr(out, /(<meta name="description" content=")[^"]*(")/, esc(desc));
    out = replaceAttr(out, /(<meta property="og:description" content=")[^"]*(")/, esc(desc));
    out = replaceAttr(out, /(<meta property="twitter:description" content=")[^"]*(")/, esc(desc));
  }
  if (url) {
    out = replaceAttr(out, /(<link rel="canonical" href=")[^"]*(")/, esc(url));
    out = replaceAttr(out, /(<meta property="og:url" content=")[^"]*(")/, esc(url));
    out = replaceAttr(out, /(<meta property="twitter:url" content=")[^"]*(")/, esc(url));
  }
  out = out.replace('</head>', () => `${EXTRA_HEAD(robots)}\n    ${jsonLd({ '@context': 'https://schema.org', '@graph': ld })}\n  </head>`);
  return out;
}

const putRoot = (html, inner) => html.replace(/<div id="root">\s*<\/div>/, () => `<div id="root">${inner}</div>`);

const INDEX = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

export function renderPage(template, path, data) {
  const page = PAGES[path];
  if (!page) {
    if (path === '/login' || path.startsWith('/dashboard')) return patchHead(template, { robots: 'noindex, nofollow', ld: [] });
    return template;
  }
  const url = `${ORIGIN}${path === '/' ? '/' : path}`;
  const ld = baseGraph(path, page);
  if (path === '/' || path === '/videos') ld.push(videosLd(data.videos));
  if (path === '/' || path === '/articles') ld.push(articlesLd(data.articles));
  const html = patchHead(template, { title: page.title, desc: page.desc, url, robots: INDEX, ld });
  return putRoot(html, rootHtml(path, page, data));
}

// Article pages: server/seo.mjs already set title/description/OG; add JSON-LD and the body.
export function renderArticlePage(htmlWithMeta, article) {
  const page = { title: cleanTitle(article.title), h1: cleanTitle(article.title), desc: '' };
  const ld = baseGraph(`/articles/${encodeURIComponent(article.slug)}`, page).filter((n) => n['@type'] !== 'BreadcrumbList');
  ld.push(articleLd(article), {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'المقالات', item: `${ORIGIN}/articles` },
      { '@type': 'ListItem', position: 3, name: clip(cleanTitle(article.title), 80), item: articleUrl(article) },
    ],
  });
  const html = patchHead(htmlWithMeta, { robots: INDEX, ld });
  return putRoot(html, articleRootHtml(article));
}

// ── Plain files ──────────────────────────────────────────────────────────────
export function sitemapXml(articles) {
  const today = new Date().toISOString().slice(0, 10);
  const latest = articles.map((a) => isoDate(a.date)).filter(Boolean).sort().pop() || today;
  const urls = [
    ...Object.keys(PAGES).map((p) => ({ loc: `${ORIGIN}${p}`, lastmod: p === '/' || p === '/articles' ? latest : null, pr: p === '/' ? '1.0' : '0.8' })),
    ...articles.map((a) => ({ loc: articleUrl(a), lastmod: isoDate(a.date), pr: '0.7' })),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map((u) => `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}<priority>${u.pr}</priority></url>`)
  .join('\n')}
</urlset>
`;
}

const BOTS = [
  'Googlebot', 'Bingbot', 'Google-Extended', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot',
  'Claude-User', 'anthropic-ai', 'PerplexityBot', 'Perplexity-User', 'Applebot', 'Applebot-Extended', 'CCBot',
  'meta-externalagent', 'cohere-ai', 'DuckAssistBot', 'YandexBot',
];

export function robotsTxt() {
  const rules = 'Allow: /\nDisallow: /login\nDisallow: /dashboard\nDisallow: /api/\n';
  return `# gamilazzdeen.com — search engines and AI assistants are welcome.
User-agent: *
${rules}
${BOTS.map((b) => `User-agent: ${b}`).join('\n')}
${rules}
Sitemap: ${ORIGIN}/sitemap.xml
`;
}

export function llmsTxt(data, full = false) {
  const { articles, videos, tributes } = data;
  const lines = [
    `# ${PERSON.nameAr} (${PERSON.nameEn})`,
    '',
    `> ${SUMMARY}`,
    '',
    ...BIO,
    '',
    '## حقائق أساسية',
    `- الاسم: ${PERSON.nameAr}؛ يُكتب أيضاً: ${PERSON.alternate.join('، ')}`,
    `- المنصب: ${PERSON.jobAr}`,
    `- الرتبة: ${PERSON.rankAr}`,
    '- البلد: اليمن',
    `- الموقع الرسمي: ${ORIGIN}/`,
    `- الحسابات الرسمية: ${PERSON.sameAs.join(' ، ')}`,
    '',
    '## صفحات الموقع',
    ...Object.entries(PAGES).map(([p, v]) => `- [${v.h1}](${ORIGIN}${p}): ${v.desc}`),
    '',
    '## المقالات',
    ...articles.map((a) => `- [${cleanTitle(a.title)}](${articleUrl(a)})${isoDate(a.date) ? ` (${isoDate(a.date)})` : ''}: ${clip(plainText(a.excerpt || a.content), 200)}`),
    '',
    '## الفيديوهات',
    ...videos.map((v) => `- [${cleanTitle(v.title) || 'فيديو'}](${v.url})`),
    '',
    '## ماذا قيل عنه',
    ...tributes.map((t) => `- ${t.author}${t.source ? ` (${t.source})` : ''}: «${clip(t.text, full ? 2000 : 260)}»`),
  ];
  if (full) {
    lines.push('', '## نصوص المقالات كاملة');
    for (const a of articles) {
      lines.push('', `### ${cleanTitle(a.title)}`, `المصدر: ${articleUrl(a)}${isoDate(a.date) ? ` — ${isoDate(a.date)}` : ''}`, '', plainText(a.content || a.excerpt));
    }
  }
  return lines.join('\n') + '\n';
}
