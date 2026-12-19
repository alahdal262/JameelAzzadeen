import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Facebook, Twitter, ArrowUpLeft, Quote } from 'lucide-react';
import { SOCIAL_POSTS, SocialPost } from '../data/socialPosts';

// "آراء ومنشورات من منصات التواصل" — a wall of voices instead of a one-card slider.
// Featured post on top, platform filter, masonry of light cards (no hot-linked
// Facebook images: their signed URLs expire), "show more" in steps, and the
// owner's own thank-you post as the closing card.

declare global {
  interface Window {
    twttr?: {
      widgets: {
        load: (target?: HTMLElement | null) => void;
        createTweet?: (
          id: string,
          target: HTMLElement,
          opts?: Record<string, unknown>
        ) => Promise<HTMLElement | undefined>;
      };
    };
  }
}

const FEATURED_ID = 11;
const THANKS_ID = 25;
const PAGE = 9;

type Filter = 'all' | 'facebook' | 'twitter';
type MaybeAvailable = SocialPost & { available?: boolean };

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const ar = (n: number) => String(n).replace(/\d/g, d => AR_DIGITS[Number(d)]);

const isPublicPost = (p: SocialPost) => {
  if ((p as MaybeAvailable).available === false) return false;
  return p.type === 'twitter' || (p.title || '').trim().length > 0;
};

const postUrl = (p: SocialPost) => p.canonicalUrl || p.sourceUrl;

const clean = (t: string) =>
  (t || '')
    .replace(/\*/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/(\.\.\.|…)$/, '')
    .trim();

const initialOf = (name: string) => {
  const n = (name || '').trim().replace(/^(م\.|د\.|الكاتبة |الكاتب |ابو |أبو )/, '');
  return [...n][0] || '؟';
};

const handleOf = (url: string) => {
  const m = url.match(/x\.com\/([^/]+)\//) || url.match(/twitter\.com\/([^/]+)\//);
  return m ? `@${m[1]}` : 'X';
};

const tweetIdOf = (url: string) => {
  const m = url.match(/status\/(\d+)/);
  return m ? m[1] : null;
};

const LinkArrow: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <ArrowUpLeft size={size} strokeWidth={2.4} aria-hidden="true" />
);

const Avatar: React.FC<{ post: SocialPost; large?: boolean }> = ({ post, large }) => (
  <span
    aria-hidden="true"
    className={`${large ? 'w-14 h-14 text-2xl' : 'w-11 h-11 text-lg'} shrink-0 rounded-full flex items-center justify-center bg-slate-800 border border-gold-400/40 text-gold-400 font-heading font-black`}
  >
    {post.type === 'twitter' ? '@' : initialOf(post.title)}
  </span>
);

// X card: shows the handle; the official tweet embed loads only when asked
// (widgets.js is slow and some tweets are deleted), then falls back to the link.
const TweetCard: React.FC<{ post: SocialPost }> = ({ post }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'idle' | 'loading' | 'shown' | 'failed'>('idle');
  const id = tweetIdOf(post.sourceUrl);

  const show = useCallback(() => {
    if (!id || !ref.current || !window.twttr?.widgets?.createTweet) {
      window.open(post.sourceUrl, '_blank', 'noopener');
      return;
    }
    setState('loading');
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      setState(ok ? 'shown' : 'failed');
    };
    // The widget only resolves once its iframe is visible and sized; give up after 12 s.
    const timer = window.setTimeout(() => finish(false), 12000);
    window.twttr.widgets
      .createTweet(id, ref.current, { theme: 'dark', lang: 'ar', dnt: true, conversation: 'none', align: 'center' })
      .then(node => { window.clearTimeout(timer); finish(!!node); })
      .catch(() => { window.clearTimeout(timer); finish(false); });
  }, [id, post.sourceUrl]);

  return (
    <>
      <div ref={ref} dir="ltr" className={state === 'idle' || state === 'failed' ? 'hidden' : 'w-full flex justify-center'} />
      {state === 'failed' && (
        <p className="text-sm text-white/60 leading-relaxed">تعذّر عرض التغريدة هنا، ربما حُذفت أو أصبحت خاصة.</p>
      )}
      <div className="flex flex-wrap gap-x-5 gap-y-1">
        {state !== 'shown' && state !== 'failed' && (
          <button
            type="button"
            onClick={show}
            disabled={state === 'loading'}
            className="inline-flex items-center gap-2 min-h-[44px] text-sm font-heading font-bold text-gold-300 hover:text-gold-200 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-400 rounded"
          >
            {state === 'loading' ? 'جاري التحميل…' : 'عرض التغريدة هنا'}
          </button>
        )}
        <a
          href={post.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 min-h-[44px] text-sm font-heading font-bold text-white/70 hover:text-gold-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-400 rounded"
        >
          فتح على X <LinkArrow />
        </a>
      </div>
    </>
  );
};

const PostCard: React.FC<{ post: SocialPost }> = ({ post }) => {
  const isX = post.type === 'twitter';
  const text = isX ? '' : clean(post.description);
  return (
    <article className="break-inside-avoid mb-5 p-6 rounded-[20px] border border-white/[0.08] hover:border-gold-400/45 bg-[#0b1324] flex flex-col gap-4 transition-colors">
      <div className="flex items-center gap-3">
        <Avatar post={post} />
        <div className="flex-1 min-w-0">
          <p className="font-heading font-bold text-white truncate" dir={isX ? 'ltr' : undefined} style={isX ? { textAlign: 'right' } : undefined}>
            {isX ? handleOf(post.sourceUrl) : post.title.trim()}
          </p>
          <p className="text-[13px] text-slate-400 mt-0.5">{isX ? 'منشور على X' : 'متابع · فيسبوك'}</p>
        </div>
        {isX ? (
          <Twitter size={18} className="text-slate-400 shrink-0" aria-label="X" />
        ) : (
          <Facebook size={18} className="text-slate-400 shrink-0" aria-label="فيسبوك" />
        )}
      </div>

      {isX ? (
        <TweetCard post={post} />
      ) : (
        <>
          {text && <p className="text-slate-300 leading-[1.9] line-clamp-6">{text}…</p>}
          <a
            href={postUrl(post)}
            target="_blank"
            rel="noreferrer"
            className="self-start inline-flex items-center gap-2 min-h-[44px] text-sm font-heading font-bold text-gold-300 hover:text-gold-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-400 rounded"
          >
            قراءة المنشور كاملاً <LinkArrow />
          </a>
        </>
      )}
    </article>
  );
};

const SocialPostsSlider: React.FC = () => {
  const all = useMemo(() => SOCIAL_POSTS.filter(isPublicPost), []);
  const featured = all.find(p => p.id === FEATURED_ID && p.type === 'facebook');
  const thanks = all.find(p => p.id === THANKS_ID && p.type === 'facebook');
  const rest = useMemo(
    () => all.filter(p => p !== featured && p !== thanks),
    [all, featured, thanks],
  );

  const [filter, setFilter] = useState<Filter>('all');
  const [shown, setShown] = useState(PAGE);

  const countX = all.filter(p => p.type === 'twitter').length;
  const countFb = all.length - countX;

  // Mix platforms: three Facebook posts, then one X post.
  const ordered = useMemo(() => {
    const fb = rest.filter(p => p.type !== 'twitter');
    const xs = rest.filter(p => p.type === 'twitter');
    const out: SocialPost[] = [];
    while (fb.length || xs.length) {
      out.push(...fb.splice(0, 3));
      if (xs.length) out.push(xs.shift()!);
    }
    return out;
  }, [rest]);

  const list = filter === 'all' ? ordered : ordered.filter(p => p.type === filter);
  const visible = list.slice(0, shown);
  const remaining = list.length - visible.length;

  const chips: { key: Filter; label: string; count: number }[] = [
    { key: 'all', label: 'الكل', count: all.length },
    { key: 'facebook', label: 'فيسبوك', count: countFb },
    { key: 'twitter', label: 'X (تويتر)', count: countX },
  ];

  if (all.length === 0) {
    return <div className="text-center text-white/50 py-12 text-sm">لا توجد منشورات عامة لعرضها حالياً.</div>;
  }

  return (
    <div className="flex flex-col gap-12">
      {/* Header */}
      <header className="flex flex-col items-center gap-4 text-center">
        <h3 className="text-3xl md:text-5xl font-heading font-black text-white leading-snug">
          آراء ومنشورات من <span className="text-gold-400">منصات التواصل</span>
        </h3>
        <p className="text-slate-400 text-base md:text-lg">ما قاله المتابعون والمعجبون على فيسبوك وتويتر</p>
        <p className="flex flex-wrap justify-center items-baseline gap-x-5 gap-y-1 text-slate-300">
          <span><strong className="font-heading font-black text-xl text-white">{ar(all.length)}</strong> منشوراً عاماً</span>
          <span aria-hidden="true" className="hidden sm:inline text-slate-600">•</span>
          <span><strong className="font-heading font-black text-xl text-white">{ar(countFb)}</strong> من فيسبوك</span>
          <span aria-hidden="true" className="hidden sm:inline text-slate-600">•</span>
          <span><strong className="font-heading font-black text-xl text-white">{ar(countX)}</strong> من X</span>
        </p>
      </header>

      {/* Featured post */}
      {featured && (
        <article className="flex flex-wrap gap-8 md:gap-10 p-7 md:p-12 rounded-[28px] border border-gold-400/35 bg-[#0b1324]">
          <div className="flex-[999_1_480px] min-w-0 flex flex-col gap-5">
            <Quote size={44} className="text-gold-400 -scale-x-100" strokeWidth={1.6} aria-hidden="true" />
            <blockquote className="font-heading font-semibold text-xl md:text-[26px] leading-[1.9] text-white">
              {clean(featured.description)}…
            </blockquote>
          </div>
          <div className="flex-[1_1_240px] flex flex-col justify-end gap-5 md:border-r md:border-white/[0.08] md:pr-8">
            <p className="font-heading font-bold text-xs tracking-[0.12em] text-gold-400">منشور مختار</p>
            <div className="flex items-center gap-3.5">
              <Avatar post={featured} large />
              <div>
                <p className="font-heading font-bold text-lg text-white">{featured.title.trim()}</p>
                <p className="text-sm text-slate-400 mt-0.5">متابع · فيسبوك</p>
              </div>
            </div>
            <a
              href={postUrl(featured)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-full bg-gold-400 hover:bg-gold-300 text-slate-900 font-heading font-bold text-[15px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400"
            >
              قراءة المنشور كاملاً <LinkArrow size={16} />
            </a>
          </div>
        </article>
      )}

      {/* Platform filter */}
      <div role="group" aria-label="تصفية حسب المنصة" className="flex flex-wrap justify-center gap-3">
        {chips.map(c => {
          const on = filter === c.key;
          return (
            <button
              key={c.key}
              type="button"
              aria-pressed={on}
              onClick={() => { setFilter(c.key); setShown(PAGE); }}
              className={`inline-flex items-center gap-2.5 min-h-[46px] px-5 rounded-full font-heading font-bold text-[15px] border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400 ${
                on
                  ? 'bg-gold-400 border-gold-400 text-slate-900'
                  : 'bg-transparent border-white/15 text-slate-300 hover:border-gold-400/50 hover:text-white'
              }`}
            >
              {c.label}
              <span className={`text-[13px] px-2.5 py-0.5 rounded-full ${on ? 'bg-slate-900/15' : 'bg-white/[0.08] text-slate-200'}`}>
                {ar(c.count)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Wall */}
      <div>
        <div className="columns-1 md:columns-2 lg:columns-3 gap-5">
          {visible.map(p => <PostCard key={p.id} post={p} />)}
        </div>
        {remaining > 0 && (
          <div className="flex justify-center mt-4">
            <button
              type="button"
              onClick={() => setShown(s => s + PAGE)}
              className="min-h-[52px] px-8 rounded-full border border-gold-400/50 bg-gold-400/[0.08] hover:bg-gold-400/15 text-gold-200 font-heading font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400"
            >
              عرض المزيد ({ar(remaining)} متبقية)
            </button>
          </div>
        )}
      </div>

      {/* The owner's own thank-you post */}
      {thanks && (
        <aside
          aria-label="رد جميل محمود عزالدين"
          className="flex flex-wrap items-end gap-8 p-7 md:p-12 rounded-[28px] bg-gold-400 text-[#1c1206]"
        >
          <div className="flex-[999_1_480px] min-w-0 flex flex-col gap-4">
            <p className="font-heading font-bold text-[13px] tracking-[0.12em] text-gold-900">ردٌّ وشكر</p>
            <p className="font-heading font-semibold text-lg md:text-[22px] leading-[1.9] line-clamp-5">
              {clean(thanks.description)}…
            </p>
            <p className="font-signature font-bold text-3xl md:text-[40px] leading-snug text-[#451a03]">جميل محمود عزالدين</p>
          </div>
          <a
            href={postUrl(thanks)}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 inline-flex items-center gap-2 min-h-[52px] px-6 rounded-full bg-slate-900 hover:bg-slate-800 text-gold-200 font-heading font-bold text-[15px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            مشاهدة الفيديو على فيسبوك <LinkArrow size={16} />
          </a>
        </aside>
      )}
    </div>
  );
};

export default SocialPostsSlider;
