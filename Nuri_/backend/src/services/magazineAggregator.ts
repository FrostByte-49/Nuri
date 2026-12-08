import Parser from 'rss-parser';
import crypto from 'crypto';
import type { PrismaClient } from '@prisma/client';

export type MagazineCategory =
  | 'beauty'
  | 'fashion'
  | 'food'
  | 'travel'
  | 'culture'
  | 'kpop'
  | 'lifestyle';

interface FeedSource {
  url: string;
  publisher: string;
  defaultCategory: MagazineCategory;
}

export const DAILY_KOREA_FEEDS: FeedSource[] = [
  { url: 'https://www.korea.net/koreanet/rss/news/7', publisher: 'Korea.net', defaultCategory: 'culture' },
  { url: 'https://www.korea.net/koreanet/rss/news/8', publisher: 'Korea.net', defaultCategory: 'food' },
  { url: 'https://www.korea.net/koreanet/rss/news/2', publisher: 'Korea.net', defaultCategory: 'culture' },
  { url: 'https://www.korean-culture.org/rss/webzineKorea.do', publisher: 'KOCIS Monthly KOREA', defaultCategory: 'culture' },
  { url: 'https://www.korean-culture.org/rss/promotionPR.do', publisher: 'Korean Cultural Service', defaultCategory: 'lifestyle' },
  { url: 'https://en.yna.co.kr/RSS/culture.xml', publisher: 'Yonhap News', defaultCategory: 'kpop' },
  { url: 'https://feed.koreatimes.co.kr/k/lifestyle.xml', publisher: 'The Korea Times', defaultCategory: 'lifestyle' },
  { url: 'https://www.soompi.com/feed', publisher: 'Soompi', defaultCategory: 'kpop' },
  { url: 'https://www.koreaherald.com/rss/020000000000.xml', publisher: 'The Korea Herald', defaultCategory: 'culture' },
];

const CATEGORY_FALLBACK_IMAGES: Record<MagazineCategory, string> = {
  beauty: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=900&h=560&fit=crop',
  fashion: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=900&h=560&fit=crop',
  food: 'https://images.unsplash.com/photo-1583224964978-2257b960c3d3?w=900&h=560&fit=crop',
  travel: 'https://images.unsplash.com/photo-1538485399081-7191377e8241?w=900&h=560&fit=crop',
  culture: 'https://images.unsplash.com/photo-1517154421773-0529f29ea451?w=900&h=560&fit=crop',
  kpop: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=900&h=560&fit=crop',
  lifestyle: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=900&h=560&fit=crop',
};

const parser = new Parser({
  timeout: 8000,
  customFields: {
    item: ['media:content', 'media:thumbnail', 'content:encoded'],
  },
});

function resolveUrl(raw: string, base: string): string | null {
  try {
    const resolved = new URL(raw.trim(), base).toString();
    return resolved.startsWith('http') ? resolved : null;
  } catch {
    return null;
  }
}

function extractFeedImage(item: any): string | null {
  if (item.enclosure?.url && (!item.enclosure.type || item.enclosure.type.startsWith('image/'))) {
    return item.enclosure.url;
  }
  const mediaContent = item['media:content'];
  if (mediaContent?.$?.url) return mediaContent.$.url;
  if (Array.isArray(mediaContent) && mediaContent[0]?.$?.url) return mediaContent[0].$.url;
  const mediaThumb = item['media:thumbnail'];
  if (mediaThumb?.$?.url) return mediaThumb.$.url;
  const html = String(item['content:encoded'] || item.content || item.summary || '');
  const imgMatch = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (imgMatch?.[1] && imgMatch[1].startsWith('http')) return imgMatch[1];
  return null;
}

async function extractOgImage(articleUrl: string): Promise<string | null> {
  try {
    const res = await fetch(articleUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,*/*',
      },
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return null;
    const html = await res.text();
    const match = html.match(
      /<meta[^>]+(?:property=["']og:image["']|name=["']twitter:image["'])[^>]+content=["']([^"']+)["']|<meta[^>]+content=["']([^"']+)["'][^>]+(?:property=["']og:image["']|name=["']twitter:image["'])/i
    );
    const raw = match?.[1] || match?.[2];
    if (!raw || raw.includes('/images/layout/og_image')) return null;
    return resolveUrl(raw, articleUrl);
  } catch {
    return null;
  }
}

function stripHtml(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function parseSafeDate(raw?: string): Date {
  if (!raw) return new Date();
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

export function categorizeArticle(text: string, fallback: MagazineCategory): MagazineCategory {
  const lower = text.toLowerCase();
  if (/(k-pop|kpop|bts|blackpink|idol|album|chart|concert|boyband|girl group|hybe|sm|jyp|yg|아이돌|케이팝)/.test(lower)) {
    return 'kpop';
  }
  if (/(skincare|k-beauty|beauty|cosmetic|serum|sunscreen|makeup|olive young|뷰티|화장품|스킨케어)/.test(lower)) {
    return 'beauty';
  }
  if (/(fashion|street style|seoul fashion|hanbok|apparel|runway|brand|패션|스타일|한복)/.test(lower)) {
    return 'fashion';
  }
  if (/(food|cuisine|recipe|kimchi|ramen|tteokbokki|bbq|street food|cafe|bakery|restaurant|한식|음식|맛집)/.test(lower)) {
    return 'food';
  }
  if (/(travel|tourism|seoul|busan|jeju|gyeongju|jeonju|train|ktx|airport|festival|여행|관광|서울|부산|제주)/.test(lower)) {
    return 'travel';
  }
  if (/(lifestyle|wellness|living|design|tea|home|라이프스타일|카페|트렌드)/.test(lower)) {
    return 'lifestyle';
  }
  return fallback;
}

function hasKorean(text: string): boolean {
  return /[\uAC00-\uD7AF]/.test(text);
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const idx = next++;
      results[idx] = await fn(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

async function generateShortSummary(
  title: string,
  snippet: string,
  publisher: string,
  geminiKeys: string[]
): Promise<{ summaryEn: string; summaryKo: string }> {
  const cleanSnippet = snippet.slice(0, 280);
  const fallbackEn = cleanSnippet
    ? `${cleanSnippet}${snippet.length > 280 ? '...' : ''}`
    : `Latest dispatch from ${publisher}: ${title}.`;
  const fallbackKo = hasKorean(title) ? fallbackEn : `${publisher} 최신 소식: ${title}`;

  if (!geminiKeys.length) {
    return { summaryEn: fallbackEn, summaryKo: fallbackKo };
  }

  const prompt = `Summarize this news metadata into a concise 1-2 sentence English summary (and Korean summary) for international readers. Retain facts only.
Headline: "${title}"
Publisher: "${publisher}"
Excerpt: "${cleanSnippet}"
Respond ONLY with JSON: {"summaryEn":"...","summaryKo":"..."}`;

  for (const key of geminiKeys.slice(0, 2)) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: 250,
              thinkingConfig: { thinkingBudget: 0 },
            },
          }),
          signal: AbortSignal.timeout(5000),
        }
      );
      if (!res.ok) continue;
      const json = (await res.json()) as any;
      const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const match = raw.match(/\{[\s\S]*\}/);
      if (match) {
        const parsed = JSON.parse(match[0]);
        if (parsed.summaryEn) {
          return {
            summaryEn: String(parsed.summaryEn).trim(),
            summaryKo: String(parsed.summaryKo || fallbackKo).trim(),
          };
        }
      }
    } catch {
      // Try next key or fall back to excerpt
    }
  }

  return { summaryEn: fallbackEn, summaryKo: fallbackKo };
}

export async function syncDailyKoreaFeeds(
  prisma: PrismaClient,
  geminiKeys: string[] = []
): Promise<number> {
  const existingRows = await prisma.magazinePost.findMany({
    select: { sourceUrl: true, slug: true },
  });
  const seenUrls = new Set(existingRows.map((r) => r.sourceUrl).filter(Boolean));
  const seenSlugs = new Set(existingRows.map((r) => r.slug));

  // Fetch All RSS Feeds In Parallel With Browser-Like Headers
  const feedResults = await Promise.allSettled(
    DAILY_KOREA_FEEDS.map(async (feed) => {
      const res = await fetch(feed.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
          Accept: 'application/rss+xml, application/xml, text/xml, */*',
        },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const xml = await res.text();
      const parsed = await parser.parseString(xml);
      return { feed, items: (parsed.items || []).slice(0, 3) };
    })
  );

  const candidates: {
    feed: FeedSource;
    sourceUrl: string;
    title: string;
    slug: string;
    rawDesc: string;
    category: MagazineCategory;
    enclosureUrl: string | null;
    publishedAt: Date;
  }[] = [];

  for (const res of feedResults) {
    if (res.status !== 'fulfilled') {
      console.warn('[Daily Korea RSS] Feed skipped:', res.reason);
      continue;
    }
    const { feed, items } = res.value;
    for (const item of items) {
      const sourceUrl = (item.link || '').trim();
      const title = stripHtml(item.title || '');
      if (!sourceUrl || !title || seenUrls.has(sourceUrl)) continue;

      seenUrls.add(sourceUrl);
      const slugHash = crypto.createHash('sha1').update(sourceUrl).digest('hex').slice(0, 8);
      const baseSlug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 40);
      const slug = `${baseSlug || 'daily-korea'}-${slugHash}`;
      if (seenSlugs.has(slug)) continue;
      seenSlugs.add(slug);

      const rawDesc = stripHtml(item.contentSnippet || item.content || item.summary || '');
      const category = categorizeArticle(`${title} ${rawDesc}`, feed.defaultCategory);
      const enclosureUrl = extractFeedImage(item);

      candidates.push({
        feed,
        sourceUrl,
        title,
        slug,
        rawDesc,
        category,
        enclosureUrl,
        publishedAt: parseSafeDate(item.isoDate || item.pubDate),
      });
    }
  }

  // Generate Summaries And Fetch Missing OpenGraph Images With Bounded Concurrency
  const newPosts = await mapWithConcurrency(candidates, 6, async (c, idx) => {
    const rotatedKeys = geminiKeys.length
      ? [
          geminiKeys[idx % geminiKeys.length],
          ...(geminiKeys.length > 1 ? [geminiKeys[(idx + 1) % geminiKeys.length]] : []),
        ]
      : [];
    const [{ summaryEn, summaryKo }, ogImage] = await Promise.all([
      generateShortSummary(c.title, c.rawDesc, c.feed.publisher, rotatedKeys),
      c.enclosureUrl ? Promise.resolve(c.enclosureUrl) : extractOgImage(c.sourceUrl),
    ]);
    return {
      slug: c.slug,
      titleEn: c.title,
      titleKo: c.title,
      summaryEn,
      summaryKo,
      contentEn: `${summaryEn}\n\nSource: ${c.feed.publisher}`,
      contentKo: `${summaryKo}\n\n출처: ${c.feed.publisher}`,
      category: c.category,
      publisher: c.feed.publisher,
      sourceUrl: c.sourceUrl,
      imageUrl: ogImage || CATEGORY_FALLBACK_IMAGES[c.category],
      publishedAt: c.publishedAt,
    };
  });

  if (newPosts.length > 0) {
    await prisma.magazinePost.createMany({
      data: newPosts,
      skipDuplicates: true,
    });
  }

  // Upgrade Existing Posts That Still Have Null Or Fallback Images Using Article OpenGraph Images
  const fallbackUrls = Object.values(CATEGORY_FALLBACK_IMAGES);
  const postsToUpgrade = await prisma.magazinePost.findMany({
    where: {
      sourceUrl: { not: null },
      OR: [{ imageUrl: null }, { imageUrl: { in: fallbackUrls } }],
    },
    select: { id: true, sourceUrl: true },
    take: 30,
  });

  if (postsToUpgrade.length > 0) {
    await mapWithConcurrency(postsToUpgrade, 6, async (post) => {
      if (!post.sourceUrl) return;
      const ogImage = await extractOgImage(post.sourceUrl);
      if (ogImage) {
        await prisma.magazinePost.update({
          where: { id: post.id },
          data: { imageUrl: ogImage },
        });
      }
    });
  }

  // Backfill Any Remaining Null Images With Category Fallbacks
  const missingImgCats = Object.keys(CATEGORY_FALLBACK_IMAGES) as MagazineCategory[];
  await Promise.all(
    missingImgCats.map((cat) =>
      prisma.magazinePost.updateMany({
        where: { imageUrl: null, category: cat },
        data: { imageUrl: CATEGORY_FALLBACK_IMAGES[cat] },
      })
    )
  );

  console.log(`[Daily Korea RSS] Added ${newPosts.length} new articles.`);
  return newPosts.length;
}
