import express from 'express';
import crypto from 'crypto';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { DESTINATIONS, SOUVENIRS, REGION_TRAVEL_TIMES, TAX_FREE_TIPS } from './data/travelData';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 4000;

// Trust Reverse Proxy Headers For Accurate Client IP Rate Limiting
app.set('trust proxy', 1);

const allowedOrigins = [
  process.env.FRONTEND_URL,
  'https://trynuri.vercel.app',
  'http://localhost:5173',
].filter(Boolean) as string[];

app.use(helmet());
app.use(
  cors({
    origin: allowedOrigins.length ? allowedOrigins : '*',
    credentials: true,
  })
);
app.use(express.json({ limit: '6mb' }));

// Timeout-Protected External Fetch Helper
function fetchWithTimeout(url: string, init: RequestInit = {}, timeoutMs = 15000) {
  return fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
}

// Bounded In-Memory TTL Cache For Hot Read Endpoints
const MAX_CACHE_ENTRIES = 200;
const responseCache = new Map<string, { data: unknown; expiresAt: number }>();

function getCached<T>(key: string): T | null {
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    responseCache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCached(key: string, data: unknown, ttlMs: number) {
  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey !== undefined) responseCache.delete(oldestKey);
  }
  responseCache.set(key, { data, expiresAt: Date.now() + ttlMs });
}

function invalidateCachePrefix(prefix: string) {
  for (const key of responseCache.keys()) {
    if (key.startsWith(prefix)) responseCache.delete(key);
  }
}

// Bounded SHA-256 Input-Hashed Cache For Expensive AI Endpoints
const MAX_AI_CACHE_ENTRIES = 60;
const AI_CACHE_TTL_MS = 30 * 60 * 1000;
const aiCache = new Map<string, { data: unknown; expiresAt: number }>();

function hashInputs(prefix: string, payload: unknown): string {
  return `${prefix}:${crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex')}`;
}

function getAiCached<T>(key: string): T | null {
  const entry = aiCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    aiCache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setAiCached(key: string, data: unknown) {
  if (aiCache.size >= MAX_AI_CACHE_ENTRIES) {
    const oldestKey = aiCache.keys().next().value;
    if (oldestKey !== undefined) aiCache.delete(oldestKey);
  }
  aiCache.set(key, { data, expiresAt: Date.now() + AI_CACHE_TTL_MS });
}

// Rate Limiters For Click Tracking, General API, And AI Endpoints
const goLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again shortly.' },
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 180,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many API requests, please slow down.' },
});

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'AI rate limit reached, please wait a minute and try again.' },
});

app.use('/api', apiLimiter);
app.use('/api/kbeauty', aiLimiter);
app.use('/api/kfashion', aiLimiter);

// 1. Health Check
app.get('/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', db: 'connected', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ status: 'error', db: 'disconnected', timestamp: new Date().toISOString() });
  }
});

// YouTube OEmbed & Page Meta (Title, Description, Tags, Thumbnail) Cache
const ytMetaCache = new Map<string, { title: string; description: string; tags: string; thumbnailUrl?: string }>();

async function fetchYouTubeMeta(
  videoUrl: string
): Promise<{ title: string; description: string; tags: string; thumbnailUrl?: string } | null> {
  if (!videoUrl.includes('youtube.com') && !videoUrl.includes('youtu.be')) return null;
  const cached = ytMetaCache.get(videoUrl);
  if (cached) return cached;
  let title = '';
  let description = '';
  let tags = '';
  let thumbnailUrl: string | undefined;

  try {
    const r = await fetchWithTimeout(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(videoUrl)}&format=json`,
      {},
      6000
    );
    if (r.ok) {
      const data = (await r.json()) as { title?: string; thumbnail_url?: string };
      if (data.title) title = data.title.trim();
      if (data.thumbnail_url) thumbnailUrl = data.thumbnail_url;
    }
  } catch {
    // Fallback To Page HTML Fetch
  }

  try {
    const pageRes = await fetchWithTimeout(
      videoUrl,
      { headers: { 'User-Agent': 'Mozilla/5.0' } },
      6000
    );
    if (pageRes.ok) {
      const html = await pageRes.text();
      if (!title) {
        const ogTitle = html.match(/<meta\s+(?:property="og:title"|name="title")\s+content="([^"]+)"/i);
        if (ogTitle?.[1]) title = ogTitle[1].replace(/ - YouTube$/i, '').trim();
      }
      const ogDesc = html.match(/<meta\s+(?:property="og:description"|name="description")\s+content="([^"]*)"/i);
      if (ogDesc?.[1]) description = ogDesc[1].trim();
      const kw = html.match(/<meta\s+name="keywords"\s+content="([^"]*)"/i);
      if (kw?.[1]) tags = kw[1].trim();
    }
  } catch {
    // Ignore HTML Fetch Error
  }

  if (title || description || tags) {
    const meta = { title, description, tags, thumbnailUrl };
    ytMetaCache.set(videoUrl, meta);
    return meta;
  }
  return null;
}

// 2. Reels Feed
app.get('/api/reels', async (req, res) => {
  try {
    const category = (req.query.category as string | undefined) || 'all';
    const cacheKey = `reels:${category}`;
    const cached = getCached(cacheKey);
    if (cached) {
      res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
      return res.json(cached);
    }

    const videos = await prisma.video.findMany({
      where: category !== 'all' ? { category } : { category: { not: 'skincare' } },
      take: 50,
      include: {
        creator: true,
        dish: {
          include: {
            recipes: { take: 1 },
          },
        },
        productTags: {
          orderBy: { startSeconds: 'asc' },
          include: {
            product: {
              include: { offers: { where: { available: true } } },
            },
          },
        },
      },
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
    });

    const enriched = await Promise.all(
      videos.map(async (v) => {
        const ytMeta = await fetchYouTubeMeta(v.videoUrl);
        if (!ytMeta) return v;
        return {
          ...v,
          titleEn: ytMeta.title,
          posterUrl: v.posterUrl || ytMeta.thumbnailUrl || null,
        };
      })
    );

    setCached(cacheKey, enriched, 30_000);
    res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
    res.json(enriched);
  } catch (err) {
    console.error('GET /api/reels error:', err);
    res.status(500).json({ error: 'Failed to load reels' });
  }
});

app.get('/api/reels/:id', async (req, res) => {
  try {
    const video = await prisma.video.findUnique({
      where: { id: req.params.id },
      include: {
        creator: true,
        dish: true,
        productTags: {
          orderBy: { startSeconds: 'asc' },
          include: {
            product: {
              include: { offers: { where: { available: true } } },
            },
          },
        },
      },
    });
    if (!video) return res.status(404).json({ error: 'Reel not found' });
    const ytMeta = await fetchYouTubeMeta(video.videoUrl);
    return res.json(
      ytMeta
        ? { ...video, titleEn: ytMeta.title, posterUrl: video.posterUrl || ytMeta.thumbnailUrl || null }
        : video
    );
  } catch (err) {
    console.error('GET /api/reels/:id error:', err);
    res.status(500).json({ error: 'Failed to load reel' });
  }
});

// 3. Recipes
app.get('/api/recipes', async (_req, res) => {
  try {
    const recipes = await prisma.recipe.findMany({
      include: {
        dish: {
          include: {
            videos: { take: 2 },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(recipes);
  } catch (err) {
    console.error('GET /api/recipes error:', err);
    res.status(500).json({ error: 'Failed to load recipes' });
  }
});

// Saved Generated Recipes List (Must Be Defined Before /Api/Recipes/:Id)
app.get('/api/recipes/saved', async (req, res) => {
  try {
    const userId = ((req.query.userId as string | undefined) || '').trim();
    const saved = await prisma.generatedRecipe.findMany({
      where: userId && userId !== 'guest' ? { OR: [{ userId }, { userId: 'guest' }] } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    const allProductIds = Array.from(new Set(saved.flatMap((r) => r.matchedProductIds)));
    const allVideoIds = Array.from(new Set(saved.map((r) => r.videoId)));

    const [products, videos] = await Promise.all([
      allProductIds.length
        ? prisma.product.findMany({
            where: { id: { in: allProductIds } },
            include: { offers: { where: { available: true } } },
          })
        : Promise.resolve([]),
      allVideoIds.length
        ? prisma.video.findMany({ where: { id: { in: allVideoIds } }, select: { id: true, videoUrl: true, posterUrl: true } })
        : Promise.resolve([]),
    ]);

    const productMap = Object.fromEntries(products.map((p) => [p.id, p]));
    const videoMap = Object.fromEntries(videos.map((v) => [v.id, v]));

    res.json(
      saved.map((r) => ({
        ...r,
        videoUrl: videoMap[r.videoId]?.videoUrl || null,
        posterUrl: videoMap[r.videoId]?.posterUrl || null,
        matchedProducts: r.matchedProductIds.map((pid) => productMap[pid]).filter(Boolean),
      }))
    );
  } catch (err) {
    console.error('GET /api/recipes/saved error:', err);
    res.status(500).json({ error: 'Failed to load saved recipes' });
  }
});

app.get('/api/recipes/:id', async (req, res) => {
  try {
    const recipe = await prisma.recipe.findUnique({
      where: { id: req.params.id },
      include: {
        dish: {
          include: {
            videos: true,
          },
        },
      },
    });
    if (!recipe) return res.status(404).json({ error: 'Recipe not found' });

    // Enrich Ingredients With Product & Offers
    const rawIngredients = (recipe.ingredients as any[]) || [];
    const productIds = rawIngredients.map((i) => i.productId).filter(Boolean);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      include: { offers: { where: { available: true } } },
    });
    const productMap = Object.fromEntries(products.map((p) => [p.id, p]));

    const enrichedIngredients = rawIngredients.map((ing) => ({
      ...ing,
      product: ing.productId ? productMap[ing.productId] || null : null,
    }));

    res.json({ ...recipe, ingredients: enrichedIngredients });
  } catch (err) {
    console.error('GET /api/recipes/:id error:', err);
    res.status(500).json({ error: 'Failed to load recipe' });
  }
});

// 4. Products & Collections
app.get('/api/products', async (req, res) => {
  try {
    const category = (req.query.category as string | undefined) || 'all';
    const search = ((req.query.search as string | undefined) || '').trim();
    const cacheKey = `products:${category}:${search.toLowerCase()}`;
    const cached = getCached(cacheKey);
    if (cached) {
      res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
      return res.json(cached);
    }

    const products = await prisma.product.findMany({
      where: {
        ...(category !== 'all' ? { category } : {}),
        ...(search
          ? {
              OR: [
                { nameEn: { contains: search, mode: 'insensitive' } },
                { nameKo: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      take: 100,
      include: {
        offers: { where: { available: true } },
        videoTags: {
          include: { video: { select: { id: true, titleEn: true, titleKo: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    setCached(cacheKey, products, 30_000);
    res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
    res.json(products);
  } catch (err) {
    console.error('GET /api/products error:', err);
    res.status(500).json({ error: 'Failed to load products' });
  }
});

app.get('/api/collections', async (_req, res) => {
  try {
    const cached = getCached('collections');
    if (cached) {
      res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
      return res.json(cached);
    }
    const collections = await prisma.collection.findMany({
      orderBy: { createdAt: 'asc' },
    });
    setCached('collections', collections, 60_000);
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json(collections);
  } catch (err) {
    console.error('GET /api/collections error:', err);
    res.status(500).json({ error: 'Failed to load collections' });
  }
});

// 5. Shopping List Builder (Merges Ingredients + Country-Aware Offers)
app.post('/api/shopping-list', async (req, res) => {
  try {
    const { items = [], country = 'US' } = req.body as {
      items: { recipeId: string; servings: number }[];
      country?: string;
    };

    if (!items.length) return res.json({ items: [], country });

    const recipeIds = items.map((i) => i.recipeId);
    const recipes = await prisma.recipe.findMany({
      where: { id: { in: recipeIds } },
    });

    const merged: Record<string, any> = {};
    const productIds = new Set<string>();

    for (const reqItem of items) {
      const recipe = recipes.find((r) => r.id === reqItem.recipeId);
      if (!recipe) continue;
      const scale = (reqItem.servings || recipe.servings) / recipe.servings;
      const ings = (recipe.ingredients as any[]) || [];

      for (const ing of ings) {
        const key = `${ing.key}-${ing.unit}`;
        const scaledAmount = Math.round((ing.amount * scale) * 100) / 100;
        if (ing.productId) productIds.add(ing.productId);

        if (merged[key]) {
          merged[key].amount = Math.round((merged[key].amount + scaledAmount) * 100) / 100;
        } else {
          merged[key] = {
            key: ing.key,
            nameEn: ing.nameEn,
            nameKo: ing.nameKo,
            amount: scaledAmount,
            unit: ing.unit,
            productId: ing.productId || null,
            substitutionEn: ing.substitutionEn || null,
            substitutionKo: ing.substitutionKo || null,
          };
        }
      }
    }

    const products = await prisma.product.findMany({
      where: { id: { in: Array.from(productIds) } },
      include: { offers: { where: { available: true } } },
    });
    const productMap = Object.fromEntries(products.map((p) => [p.id, p]));

    const result = Object.values(merged).map((item: any) => {
      const product = item.productId ? productMap[item.productId] : null;
      const countryOffers = product
        ? product.offers.filter(
            (o: any) => o.countryCodes.includes(country) || o.countryCodes.includes('GLOBAL')
          )
        : [];
      return {
        ...item,
        product: product ? { id: product.id, nameEn: product.nameEn, nameKo: product.nameKo, imageUrl: product.imageUrl, status: product.status } : null,
        offers: countryOffers,
      };
    });

    res.json({ country, items: result });
  } catch (err) {
    console.error('POST /api/shopping-list error:', err);
    res.status(500).json({ error: 'Failed to build shopping list' });
  }
});

// 6. Click Tracking & Country-Aware Redirect (/Go/:OfferId)
app.get('/go/:offerId', goLimiter, async (req, res) => {
  try {
    const offerId = String(req.params.offerId);
    const src = (req.query.src as string) || 'reel';
    const videoId = (req.query.videoId as string) || null;
    const recipeId = (req.query.recipeId as string) || null;
    const country =
      (req.query.country as string) ||
      (req.headers['cf-ipcountry'] as string) ||
      'US';

    const offer = await prisma.productOffer.findUnique({
      where: { id: offerId },
    });

    if (!offer) {
      return res.status(404).json({ error: 'Offer not found' });
    }

    await prisma.clickEvent.create({
      data: {
        productId: offer.productId,
        offerId: offer.id,
        videoId,
        recipeId,
        source: src,
        country: country.toUpperCase().slice(0, 6),
      },
    });

    let targetUrl = offer.affiliateUrl;
    if (targetUrl.includes('amazon.in') && !targetUrl.includes('tag=')) {
      targetUrl += (targetUrl.includes('?') ? '&' : '?') + 'tag=nuristore-21';
    }

    return res.redirect(302, targetUrl);
  } catch (err) {
    console.error('GET /go/:offerId error:', err);
    res.status(500).json({ error: 'Redirect failed' });
  }
});

// 7. Creator Dashboard Analytics
app.get('/api/dashboard', async (_req, res) => {
  try {
    const cached = getCached('dashboard');
    if (cached) return res.json(cached);

    const [totalClicks, clicksByCountry, clicksByProduct, clicksByVideo] = await Promise.all([
      prisma.clickEvent.count(),
      prisma.clickEvent.groupBy({
        by: ['country'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
      }),
      prisma.clickEvent.groupBy({
        by: ['productId'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 5,
      }),
      prisma.clickEvent.groupBy({
        by: ['videoId'],
        _count: { id: true },
        where: { videoId: { not: null } },
        orderBy: { _count: { id: 'desc' } },
        take: 5,
      }),
    ]);

    const productIds = clicksByProduct.map((c) => c.productId);
    const videoIds = clicksByVideo.map((c) => c.videoId!).filter(Boolean);

    const [products, videos] = await Promise.all([
      prisma.product.findMany({ where: { id: { in: productIds } } }),
      prisma.video.findMany({ where: { id: { in: videoIds } } }),
    ]);

    const productMap = Object.fromEntries(products.map((p) => [p.id, p]));
    const videoMap = Object.fromEntries(videos.map((v) => [v.id, v]));

    // Illustrative Conversion: 4% Purchase Rate * $30 AOV * 6% Commission = ~$0.072/Click
    const estEarningsUsd = Number((totalClicks * 0.072).toFixed(2));

    const payload = {
      totalClicks,
      estEarningsUsd,
      byCountry: clicksByCountry.map((c) => ({ country: c.country, clicks: c._count.id })),
      topProducts: clicksByProduct.map((c) => ({
        product: productMap[c.productId] || { nameEn: 'Unknown', nameKo: '알 수 없음' },
        clicks: c._count.id,
      })),
      topReels: clicksByVideo.map((c) => ({
        video: videoMap[c.videoId!] || { titleEn: 'Unknown', titleKo: '알 수 없음' },
        clicks: c._count.id,
      })),
    };
    setCached('dashboard', payload, 15_000);
    res.json(payload);
  } catch (err) {
    console.error('GET /api/dashboard error:', err);
    res.status(500).json({ error: 'Failed to load dashboard' });
  }
});

// 8. Creator Tagging Tool (Protected Admin)
app.post('/api/admin/tags', async (req, res) => {
  const secret = req.headers['x-admin-secret'];
  if (secret !== (process.env.ADMIN_SECRET || 'nuri-creator-demo')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const { videoId, productId, startSeconds, endSeconds, labelEn, labelKo } = req.body;
    const tag = await prisma.videoProductTag.create({
      data: {
        videoId,
        productId,
        startSeconds: Number(startSeconds),
        endSeconds: Number(endSeconds),
        labelEn,
        labelKo,
      },
      include: { product: true },
    });
    invalidateCachePrefix('reels:');
    res.status(201).json(tag);
  } catch (err) {
    console.error('POST /api/admin/tags error:', err);
    res.status(500).json({ error: 'Failed to create tag' });
  }
});

async function syncMagazineFeeds() {
  const feeds = [
    { url: 'https://www.soompi.com/feed', category: 'kpop' },
    { url: 'https://www.koreaherald.com/rss/020000000000.xml', category: 'culture' },
  ];

  const decodeHtml = (s: string) =>
    s
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .trim();

  let added = 0;
  for (const feed of feeds) {
    try {
      const r = await fetchWithTimeout(feed.url, { headers: { 'User-Agent': 'NURI-Bot/1.0' } });
      if (!r.ok) continue;
      const xml = await r.text();
      const items = xml.match(/<item>[\s\S]*?<\/item>/g)?.slice(0, 10) || [];

      for (const item of items) {
        const titleRaw = item.match(/<title>([\s\S]*?)<\/title>/)?.[1] || '';
        const descRaw = item.match(/<description>([\s\S]*?)<\/description>/)?.[1] || '';
        const imgMatch =
          item.match(/<media:content[^>]*url="([^"]+)"/)?.[1] ||
          item.match(/<enclosure[^>]*url="([^"]+)"/)?.[1] ||
          item.match(/<img[^>]*src="([^"]+)"/)?.[1] ||
          'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&h=500&fit=crop';

        const titleEn = decodeHtml(titleRaw);
        const summaryEn = decodeHtml(descRaw).slice(0, 220) + (descRaw.length > 220 ? '...' : '');
        if (!titleEn) continue;

        const slug = `${titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60)}-${feed.category}`;
        await prisma.magazinePost.upsert({
          where: { slug },
          update: { titleEn, summaryEn, imageUrl: imgMatch },
          create: {
            slug,
            titleEn,
            titleKo: titleEn,
            summaryEn,
            summaryKo: summaryEn,
            contentEn: summaryEn,
            contentKo: summaryEn,
            category: feed.category,
            imageUrl: imgMatch,
          },
        });
        added++;
      }
    } catch (e) {
      console.warn(`[Magazine RSS] Failed ${feed.url}:`, e);
    }
  }
  return added;
}

// 9. Magazine (K-Pop, Idols, Culture, Food News)
let magazineSyncPromise: Promise<number> | null = null;
app.get('/api/magazine', async (req, res) => {
  try {
    const category = (req.query.category as string | undefined) || 'all';
    const cacheKey = `magazine:${category}`;
    const cached = getCached(cacheKey);
    if (cached) {
      res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
      return res.json(cached);
    }

    const count = await prisma.magazinePost.count();
    if (count < 6) {
      if (!magazineSyncPromise) {
        magazineSyncPromise = syncMagazineFeeds().finally(() => {
          magazineSyncPromise = null;
        });
      }
      await magazineSyncPromise;
    }
    const posts = await prisma.magazinePost.findMany({
      where: category !== 'all' ? { category } : undefined,
      take: 50,
      orderBy: { publishedAt: 'desc' },
    });
    setCached(cacheKey, posts, 60_000);
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json(posts);
  } catch (err) {
    console.error('GET /api/magazine error:', err);
    res.status(500).json({ error: 'Failed to load magazine posts' });
  }
});

// 9b. Sync Live K-Culture / K-Pop Magazine Posts From Free Public RSS Feeds
app.post('/api/admin/sync-magazine', async (_req, res) => {
  const added = await syncMagazineFeeds();
  invalidateCachePrefix('magazine:');
  res.json({ synced: added });
});

// 10. Creator / User Reel Submission
app.post('/api/admin/reels', async (req, res) => {
  const secret = req.headers['x-admin-secret'];
  if (secret !== (process.env.ADMIN_SECRET || 'nuri-creator-demo')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const { titleEn, titleKo, captionEn, captionKo, videoUrl, originalUrl, category } = req.body;
    const creator = await prisma.creator.findFirst();
    if (!creator) return res.status(400).json({ error: 'No creator found' });

    const video = await prisma.video.create({
      data: {
        creatorId: creator.id,
        titleEn,
        titleKo: titleKo || titleEn,
        captionEn: captionEn || '',
        captionKo: captionKo || captionEn || '',
        videoSource: 'self_hosted',
        videoUrl,
        originalUrl,
        category: category || 'street_food',
      },
    });
    invalidateCachePrefix('reels:');
    res.status(201).json(video);
  } catch (err) {
    console.error('POST /api/admin/reels error:', err);
    res.status(500).json({ error: 'Failed to add reel' });
  }
});

// 11. Add Product + Affiliate Offer (Protected Admin)
app.post('/api/admin/products', async (req, res) => {
  const secret = req.headers['x-admin-secret'];
  if (secret !== (process.env.ADMIN_SECRET || 'nuri-creator-demo')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const {
      nameEn,
      nameKo,
      descriptionEn,
      category,
      imageUrl,
      status,
      priceUsd,
      retailer,
      affiliateUrl,
      priceDisplay,
      countryCodes,
    } = req.body;

    let finalNameKo = nameKo;
    let finalDescKo = descriptionEn || '';
    if (!finalNameKo) {
      const keys = getGeminiKeys();
      if (keys.length > 0) {
        try {
          const trRes = await fetchWithTimeout(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${keys[0]}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [
                  {
                    parts: [
                      {
                        text: `Translate this e-commerce product title and short description to natural Korean. Respond ONLY with JSON: {"nameKo":"...","descriptionKo":"..."}.\nTitle: ${nameEn}\nDescription: ${descriptionEn || ''}`,
                      },
                    ],
                  },
                ],
                generationConfig: { temperature: 0.2, maxOutputTokens: 200 },
              }),
            }
          );
          if (trRes.ok) {
            const trJson = (await trRes.json()) as any;
            const raw = trJson?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            const match = raw.match(/\{[\s\S]*\}/);
            if (match) {
              const parsed = JSON.parse(match[0]);
              if (parsed.nameKo) finalNameKo = parsed.nameKo;
              if (parsed.descriptionKo) finalDescKo = parsed.descriptionKo;
            }
          }
        } catch {
          // fallback to English
        }
      }
    }

    let computedPriceUsd = Number(priceUsd);
    if (!computedPriceUsd && priceDisplay) {
      const num = parseFloat(String(priceDisplay).replace(/[^0-9.]/g, ''));
      if (!Number.isNaN(num) && num > 0) {
        computedPriceUsd = String(priceDisplay).includes('₹') || num >= 100
          ? Number((num / 84.5).toFixed(2))
          : num;
      }
    }

    const slug = `${nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
    const product = await prisma.product.create({
      data: {
        slug,
        nameEn,
        nameKo: finalNameKo || nameEn,
        descriptionEn: descriptionEn || '',
        descriptionKo: finalDescKo,
        category: category || 'skincare',
        imageUrl: imageUrl || null,
        status: status || 'nuri_editorial',
        priceUsd: computedPriceUsd || 19.99,
        offers: affiliateUrl
          ? {
              create: [
                {
                  retailer: retailer || 'Amazon.in',
                  affiliateUrl,
                  priceDisplay: priceDisplay || `$${priceUsd || 19.99}`,
                  countryCodes: countryCodes?.length ? countryCodes : ['IN', 'GLOBAL'],
                },
              ],
            }
          : undefined,
      },
      include: { offers: true },
    });
    invalidateCachePrefix('products:');
    invalidateCachePrefix('reels:');
    res.status(201).json(product);
  } catch (err) {
    console.error('POST /api/admin/products error:', err);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// Helper: rotate through all GEMINI* env vars (GEMINI_API_KEYS, GEMINI_API_KEY, GEMINI_API_KEY_1..N)
let geminiKeyIdx = 0;
function getGeminiKeys(): string[] {
  const clean = (s: string) => s.trim().replace(/^["']+|["']+$/g, '');
  const multi = (process.env.GEMINI_API_KEYS || '')
    .split(',')
    .map(clean)
    .filter((k) => k.length > 10);
  for (const [k, v] of Object.entries(process.env).sort(([a], [b]) => a.localeCompare(b))) {
    if (k.toUpperCase().startsWith('GEMINI') && k !== 'GEMINI_API_KEYS' && v) {
      const val = clean(v);
      if (val.length > 10 && !multi.includes(val)) multi.push(val);
    }
  }
  if (multi.length <= 1) return multi;
  const rotated = [...multi.slice(geminiKeyIdx % multi.length), ...multi.slice(0, geminiKeyIdx % multi.length)];
  geminiKeyIdx = (geminiKeyIdx + 1) % multi.length;
  return rotated;
}

const GEMINI_TEXT_MODELS = [
  'gemini-3.1-flash-lite',
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
];

function buildSkinAdvisorFallback(skinType: string, concerns: string[], skincareProducts: any[]) {
  const skinGuides: Record<string, { cleanser: string; moisturizer: string; summaryNote: string }> = {
    Oily: {
      cleanser: 'Start with a gentle low-pH gel or mild salicylic cleanser to balance excess sebum without stripping.',
      moisturizer: 'Lock in hydration with an oil-free, water-gel cream and a weightless matte-finish SPF 50+.',
      summaryNote: 'balances sebum while keeping hydration light and breathable',
    },
    Dry: {
      cleanser: 'Use a non-foaming milk or hydrating oil-to-foam cleanser so your moisture barrier stays intact.',
      moisturizer: 'Seal in layers with a ceramide-rich barrier cream and a nourishing, dewy SPF 50+.',
      summaryNote: 'deeply replenishes lipids and locks in lasting moisture',
    },
    Combination: {
      cleanser: 'Cleanse gently with a pH-balanced amino-acid gel cleanser to calm both dry cheeks and an oily T-zone.',
      moisturizer: 'Apply a lightweight lotion across the T-zone, layer extra cream on dry areas, and finish with daily SPF 50+.',
      summaryNote: 'harmonizes T-zone oil control with cheek hydration',
    },
    Sensitive: {
      cleanser: 'Use a fragrance-free, minimal-ingredient pH 5.5 cleanser with lukewarm water only.',
      moisturizer: 'Soothe and protect with a panthenol-ceramide barrier cream and a gentle mineral/hybrid SPF 50+.',
      summaryNote: 'prioritizes barrier repair with zero harsh irritants',
    },
    Normal: {
      cleanser: 'Maintain skin clarity with a gentle morning rinse and a balanced evening low-pH cleanser.',
      moisturizer: 'Keep skin resilient with a daily hydrating lotion and broad-spectrum SPF 50+.',
      summaryNote: 'maintains healthy glass-skin balance and glow',
    },
  };

  const concernGuides: Record<string, { step: string; keywords: string[] }> = {
    'Acne & Blemishes': {
      step: 'Target breakouts with a gentle BHA/Centella Asiatica calming toner or spot serum 2–3 nights a week.',
      keywords: ['acne', 'bha', 'tea tree', 'centella', 'cica', 'salicylic', 'clarifying', 'blemish'],
    },
    Dullness: {
      step: 'Boost radiance with a rice-extract or niacinamide brightening essence on damp skin.',
      keywords: ['glow', 'bright', 'rice', 'niacinamide', 'vitamin', 'radiance', 'glass'],
    },
    'Dark Spots': {
      step: 'Fade hyperpigmentation evenly using alpha-arbutin, niacinamide, or fermented rice tone-up serum.',
      keywords: ['spot', 'niacinamide', 'vitamin c', 'arbutin', 'dark', 'tone', 'bright'],
    },
    Redness: {
      step: 'Calm visible redness with heartleaf (houttuynia), mugwort, or madecassoside soothing ampoule.',
      keywords: ['calm', 'sooth', 'centella', 'mugwort', 'heartleaf', 'redness', 'cica', 'relief'],
    },
    Dryness: {
      step: 'Layer 2 thin coats of snail mucin or hyaluronic acid essence on damp skin to prevent transepidermal water loss.',
      keywords: ['hydrat', 'snail', 'mucin', 'hyaluronic', 'moisture', 'dry', 'cream', 'essence'],
    },
    'Fine Lines': {
      step: 'Support elasticity at night with ginseng, peptide, or gentle bakuchiol/retinal firming serum.',
      keywords: ['peptide', 'ginseng', 'retinol', 'collagen', 'firm', 'aging', 'line', 'snail'],
    },
  };

  const guide = skinGuides[skinType] || skinGuides.Combination;
  const activeConcerns = concerns.length ? concerns : ['Dullness'];
  const concernSteps = activeConcerns
    .map((c) => concernGuides[c]?.step)
    .filter(Boolean);

  const kwPool = activeConcerns.flatMap((c) => concernGuides[c]?.keywords || []);
  const scored = [...skincareProducts]
    .map((p) => {
      const hay = `${p.nameEn} ${p.descriptionEn}`.toLowerCase();
      const score = kwPool.reduce((acc, kw) => (hay.includes(kw) ? acc + 1 : acc), 0);
      return { p, score };
    })
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);

  return {
    summary: `For ${skinType.toLowerCase()} skin${concerns.length ? ` with ${concerns.join(', ').toLowerCase()}` : ''}, this K-beauty routine ${guide.summaryNote}. Consistent gentle layering and daily UV protection will deliver the best results.`,
    routineSteps: [
      `Step 1 (Cleanse): ${guide.cleanser}`,
      ...concernSteps.map((s, i) => `Step ${i + 2} (Treat): ${s}`),
      `Step ${concernSteps.length + 2} (Seal & Protect): ${guide.moisturizer}`,
    ],
    recommendations: (scored.length ? scored : skincareProducts).slice(0, 3),
  };
}

// 12. K-Beauty AI Skin Advisor (Gemini Vision)
app.post('/api/kbeauty/analyze', async (req, res) => {
  try {
    const { skinType = 'Combination', concerns = [], imageBase64, mimeType = 'image/jpeg' } = req.body as {
      skinType?: string;
      concerns?: string[];
      imageBase64?: string;
      mimeType?: string;
    };

    const aiKey = hashInputs('kbeauty-analyze', { skinType, concerns, imageBase64: imageBase64 || '', mimeType });
    const cachedAi = getAiCached(aiKey);
    if (cachedAi) return res.json(cachedAi);

    const skincareProducts = await prisma.product.findMany({
      where: { category: 'skincare' },
      include: { offers: { where: { available: true } } },
    });

    const keys = getGeminiKeys();
    const catalogSummary = skincareProducts.map((p) => ({
      id: p.id,
      name: p.nameEn,
      description: p.descriptionEn,
    }));

    let analysisText = '';
    let recommendedIds: string[] = [];
    let modelUsed = 'fallback';
    let lastError = keys.length === 0 ? 'No GEMINI_API_KEY configured in .env' : '';

    if (keys.length > 0) {
      const prompt = `You are NURI's Korean skincare (K-Beauty) specialist.
User's self-reported skin type: ${skinType}.
User's concerns: ${concerns.length ? concerns.join(', ') : 'General glow & hydration'}.
Available NURI K-Beauty catalog: ${JSON.stringify(catalogSummary)}.

Analyze the user's skin (including the attached photo if provided) and respond ONLY with valid JSON (no markdown fences) in this exact shape:
{
  "summary": "2-3 concise, friendly sentences analyzing their skin needs and suggesting a K-beauty routine.",
  "routineSteps": ["Step 1: ...", "Step 2: ...", "Step 3: ..."],
  "recommendedProductIds": ["id1", "id2"]
}
Only include product IDs from the provided catalog. If the catalog is empty, return an empty array for recommendedProductIds.`;

      const parts: any[] = [{ text: prompt }];
      if (imageBase64) {
        const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '');
        parts.push({
          inlineData: {
            mimeType,
            data: cleanBase64,
          },
        });
      }

      for (const apiKey of keys) {
        for (const model of GEMINI_TEXT_MODELS) {
          try {
            const geminiRes = await fetchWithTimeout(
              `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  contents: [{ parts }],
                  generationConfig: { temperature: 0.4, maxOutputTokens: 500 },
                }),
              }
            );

            if (!geminiRes.ok) {
              const errBody = await geminiRes.text();
              lastError = `${model} (${geminiRes.status}): ${errBody.slice(0, 120)}`;
              console.warn(`[Gemini] ${lastError}`);
              continue;
            }
            const json = (await geminiRes.json()) as any;
            const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            const jsonMatch = rawText.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
              lastError = `${model} returned non-JSON`;
              console.warn(`[Gemini] ${lastError}:`, rawText.slice(0, 180));
              continue;
            }
            const parsed = JSON.parse(jsonMatch[0]);
            analysisText = parsed.summary || '';
            recommendedIds = Array.isArray(parsed.recommendedProductIds) ? parsed.recommendedProductIds : [];
            modelUsed = model;
            const payload = {
              model: modelUsed,
              summary: analysisText,
              routineSteps: Array.isArray(parsed.routineSteps) ? parsed.routineSteps : [],
              recommendations: skincareProducts.filter((p) => recommendedIds.includes(p.id)).length
                ? skincareProducts.filter((p) => recommendedIds.includes(p.id))
                : skincareProducts.slice(0, 3),
            };
            setAiCached(aiKey, payload);
            return res.json(payload);
          } catch (e) {
            console.warn(`[Gemini] ${model} error:`, e);
          }
        }
      }
    }

    // Tailored Fallback For Every Skin Type & Concern Combination
    const fallback = buildSkinAdvisorFallback(skinType, concerns, skincareProducts);
    return res.json({
      model: modelUsed,
      errorReason: lastError || undefined,
      ...fallback,
    });
  } catch (err) {
    console.error('POST /api/kbeauty/analyze error:', err);
    res.status(500).json({ error: 'Failed to analyze skin profile' });
  }
});

// 13. K-Beauty Routine Chat Follow-up
app.post('/api/kbeauty/chat', async (req, res) => {
  try {
    const { message, skinType = 'Combination', concerns = [], history = [] } = req.body as {
      message: string;
      skinType?: string;
      concerns?: string[];
      history?: { role: string; text: string }[];
    };

    const aiKey = hashInputs('kbeauty-chat', { message, skinType, concerns, history });
    const cachedAi = getAiCached(aiKey);
    if (cachedAi) return res.json(cachedAi);

    const keys = getGeminiKeys();
    if (keys.length > 0) {
      const context = `You are NURI's K-Beauty routine assistant. User skin type: ${skinType}. Concerns: ${concerns.join(', ') || 'general care'}.
Recent conversation: ${JSON.stringify(history.slice(-4))}
User question: ${message}
Reply concisely in 2-4 sentences explaining when and how to use K-beauty products safely.`;

      for (const apiKey of keys) {
        for (const model of GEMINI_TEXT_MODELS) {
          try {
            const geminiRes = await fetchWithTimeout(
              `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  contents: [{ parts: [{ text: context }] }],
                  generationConfig: { temperature: 0.5, maxOutputTokens: 250 },
                }),
              }
            );
            if (!geminiRes.ok) continue;
            const json = (await geminiRes.json()) as any;
            const reply = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
            if (reply) {
              const payload = { reply, model };
              setAiCached(aiKey, payload);
              return res.json(payload);
            }
          } catch {
            // Try Next Model / Key
          }
        }
      }
    }

    return res.json({
      model: 'fallback',
      reply: `For ${skinType.toLowerCase()} skin, apply lighter water-based essences first on damp skin, followed by targeted serums, and seal with moisturizer (plus SPF 50+ every morning).`,
    });
  } catch (err) {
    console.error('POST /api/kbeauty/chat error:', err);
    res.status(500).json({ error: 'Chat failed' });
  }
});

// Helper: rotate through all WEARO* env vars (WEARO_API_KEY, WEARO_API_KEY_1..N)
let wearoKeyIdx = 0;
function getWearoKeys(): string[] {
  const multi: string[] = [];
  for (const [k, v] of Object.entries(process.env)) {
    if (k.toUpperCase().startsWith('WEARO') && v?.trim()) {
      const val = v.trim();
      if (!multi.includes(val)) multi.push(val);
    }
  }
  if (multi.length <= 1) return multi;
  const rotated = [...multi.slice(wearoKeyIdx % multi.length), ...multi.slice(0, wearoKeyIdx % multi.length)];
  wearoKeyIdx = (wearoKeyIdx + 1) % multi.length;
  return rotated;
}

// 14. K-Fashion Virtual Try-On (Wearo API + Key Rotation + Gemini Stylist Fallback)
app.post('/api/kfashion/tryon', async (req, res) => {
  try {
    const { productId, personImageBase64 } = req.body as {
      productId: string;
      personImageBase64?: string;
    };

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const wearoKeys = getWearoKeys();
    const keys = getGeminiKeys();
    if (!product.imageUrl) {
      return res.json({ fallback: true, imageDataUrl: null, model: 'fallback' });
    }

    const defaultModelUrl = 'https://smartduke.studio/demo/hale/img/wear-04.webp';
    const userPhotoInput = personImageBase64 || defaultModelUrl;

    const aiKey = hashInputs('kfashion-tryon', {
      productId,
      garmentImageUrl: product.imageUrl,
      personImage: userPhotoInput,
    });
    const cachedAi = getAiCached(aiKey);
    if (cachedAi) return res.json(cachedAi);

    // 1. Try Wearo Virtual Try-On API with key rotation
    for (const wKey of wearoKeys) {
      try {
        const wearoRes = await fetchWithTimeout('https://api.wearo.io/functions/v1/tryon-api', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-API-Key': wKey,
          },
          body: JSON.stringify({
            userPhoto: userPhotoInput,
            productImage: product.imageUrl,
          }),
        });

        if (!wearoRes.ok) {
          const errTxt = await wearoRes.text();
          console.warn(`[Wearo] failed (${wearoRes.status}):`, errTxt.slice(0, 200));
          continue;
        }

        const wJson = (await wearoRes.json()) as any;
        const resultImg =
          wJson?.imageUrl ||
          wJson?.resultUrl ||
          wJson?.outputUrl ||
          wJson?.tryOnImageUrl ||
          wJson?.image ||
          wJson?.url ||
          wJson?.data?.imageUrl;

        if (resultImg) {
          const payload = {
            fallback: false,
            model: 'wearo-vton',
            imageDataUrl: resultImg,
          };
          setAiCached(aiKey, payload);
          return res.json(payload);
        }
        console.warn('[Wearo] unexpected response shape:', JSON.stringify(wJson).slice(0, 200));
      } catch (e) {
        console.warn('[Wearo] error:', e);
      }
    }

    if (!keys.length) {
      return res.json({ fallback: true, imageDataUrl: null, model: 'fallback' });
    }

    // Fetch garment image as base64
    const garmentRes = await fetchWithTimeout(product.imageUrl);
    if (!garmentRes.ok) {
      return res.json({ fallback: true, imageDataUrl: null, model: 'fallback' });
    }
    const garmentBuf = Buffer.from(await garmentRes.arrayBuffer());
    const garmentMime = garmentRes.headers.get('content-type') || 'image/jpeg';

    // Person image: user's photo or default NURI standing model
    let personBase64 = personImageBase64?.replace(/^data:[^;]+;base64,/, '');
    let personMime = 'image/jpeg';
    if (!personBase64) {
      const modelRes = await fetchWithTimeout('https://smartduke.studio/demo/hale/img/wear-04.webp');
      if (modelRes.ok) {
        personBase64 = Buffer.from(await modelRes.arrayBuffer()).toString('base64');
        personMime = 'image/webp';
      }
    }

    if (!personBase64) {
      // Fallback when image-gen models hit free-tier 429/403: generate AI Fit & Styling Match with gemini-2.5-flash
    for (const key of keys) {
      try {
        const styleRes = await fetchWithTimeout(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `You are NURI's Seoul K-Fashion stylist. Look at the person in the first image and the garment (${product.nameEn} - ${product.descriptionEn}) in the second image. Give a concise 2-sentence fit & styling recommendation (how it suits them and what to pair it with).`,
                    },
                    { inlineData: { mimeType: personMime, data: personBase64 } },
                    { inlineData: { mimeType: garmentMime, data: garmentBuf.toString('base64') } },
                  ],
                },
              ],
              generationConfig: { temperature: 0.5, maxOutputTokens: 160 },
            }),
          }
        );
        if (styleRes.ok) {
          const sJson = (await styleRes.json()) as any;
          const stylingNote = sJson?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (stylingNote) {
            return res.json({
              fallback: true,
              imageDataUrl: null,
              model: 'gemini-2.5-flash',
              stylingNote,
            });
          }
        }
      } catch {
        // try next key
      }
    }

    return res.json({ fallback: true, imageDataUrl: null, model: 'fallback' });
    }

    const prompt = `Dress the person in the first image in the exact clothing item (${product.nameEn}) shown in the second image. Keep the person's face, pose, body proportions, and clean light studio background unchanged. Output a photorealistic full-body studio fashion photo.`;
    const imageModels = ['gemini-2.5-flash-image', 'gemini-2.0-flash-exp-image-generation'];

    for (const key of keys) {
      for (const model of imageModels) {
        try {
          const geminiRes = await fetchWithTimeout(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [
                  {
                    parts: [
                      { text: prompt },
                      { inlineData: { mimeType: personMime, data: personBase64 } },
                      { inlineData: { mimeType: garmentMime, data: garmentBuf.toString('base64') } },
                    ],
                  },
                ],
                generationConfig: { responseModalities: ['IMAGE', 'TEXT'] },
              }),
            }
          );

          if (!geminiRes.ok) {
            const errTxt = await geminiRes.text();
            console.warn(`[NanoBanana] ${model} failed (${geminiRes.status}):`, errTxt.slice(0, 180));
            continue;
          }

          const json = (await geminiRes.json()) as any;
          const parts = json?.candidates?.[0]?.content?.parts || [];
          const imgPart = parts.find((p: any) => p.inlineData?.data);
          if (imgPart?.inlineData?.data) {
            const outMime = imgPart.inlineData.mimeType || 'image/png';
            const payload = {
              fallback: false,
              model,
              imageDataUrl: `data:${outMime};base64,${imgPart.inlineData.data}`,
            };
            setAiCached(aiKey, payload);
            return res.json(payload);
          }
        } catch {
          // try next model/key
        }
      }
    }

    // Fallback when image-gen models hit free-tier 429/403: generate AI Fit & Styling Match with gemini-2.5-flash
    for (const key of keys) {
      try {
        const styleRes = await fetchWithTimeout(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `You are NURI's Seoul K-Fashion stylist. Look at the person in the first image and the garment (${product.nameEn} - ${product.descriptionEn}) in the second image. Give a concise 2-sentence fit & styling recommendation (how it suits them and what to pair it with).`,
                    },
                    { inlineData: { mimeType: personMime, data: personBase64 } },
                    { inlineData: { mimeType: garmentMime, data: garmentBuf.toString('base64') } },
                  ],
                },
              ],
              generationConfig: { temperature: 0.5, maxOutputTokens: 160 },
            }),
          }
        );
        if (styleRes.ok) {
          const sJson = (await styleRes.json()) as any;
          const stylingNote = sJson?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (stylingNote) {
            return res.json({
              fallback: true,
              imageDataUrl: null,
              model: 'gemini-2.5-flash',
              stylingNote,
            });
          }
        }
      } catch {
        // try next key
      }
    }

    return res.json({ fallback: true, imageDataUrl: null, model: 'fallback' });
  } catch (err) {
    console.error('POST /api/kfashion/tryon error:', err);
    res.status(500).json({ error: 'Try-on generation failed' });
  }
});

// 15. User Saved Products, Reels & Skin Reports (Persisted In PostgreSQL)
app.get('/api/saved/:userId', async (req, res) => {
  try {
    const userId = String(req.params.userId || '').trim();
    if (!userId || userId === 'guest') {
      return res.json({ productIds: [], reelIds: [], skinReports: [] });
    }
    const [products, reels, skinReports] = await Promise.all([
      prisma.savedProduct.findMany({ where: { userId }, select: { productId: true }, orderBy: { createdAt: 'desc' } }),
      prisma.savedReel.findMany({ where: { userId }, select: { videoId: true }, orderBy: { createdAt: 'desc' } }),
      prisma.skinReport.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 20 }),
    ]);
    res.json({
      productIds: products.map((p) => p.productId),
      reelIds: reels.map((r) => r.videoId),
      skinReports,
    });
  } catch (err) {
    console.error('GET /api/saved/:userId error:', err);
    res.status(500).json({ error: 'Failed to load saved items' });
  }
});

app.post('/api/saved/products/toggle', async (req, res) => {
  try {
    const { userId, productId } = req.body as { userId?: string; productId?: string };
    if (!userId || !productId || userId === 'guest') {
      return res.status(400).json({ error: 'userId and productId are required' });
    }
    const existing = await prisma.savedProduct.findUnique({
      where: { userId_productId: { userId, productId } },
    });
    if (existing) {
      await prisma.savedProduct.delete({ where: { id: existing.id } });
      return res.json({ saved: false });
    }
    await prisma.savedProduct.create({ data: { userId, productId } });
    return res.json({ saved: true });
  } catch (err) {
    console.error('POST /api/saved/products/toggle error:', err);
    res.status(500).json({ error: 'Failed to toggle saved product' });
  }
});

app.post('/api/saved/reels/toggle', async (req, res) => {
  try {
    const { userId, videoId } = req.body as { userId?: string; videoId?: string };
    if (!userId || !videoId || userId === 'guest') {
      return res.status(400).json({ error: 'userId and videoId are required' });
    }
    const existing = await prisma.savedReel.findUnique({
      where: { userId_videoId: { userId, videoId } },
    });
    if (existing) {
      await prisma.savedReel.delete({ where: { id: existing.id } });
      return res.json({ saved: false });
    }
    await prisma.savedReel.create({ data: { userId, videoId } });
    return res.json({ saved: true });
  } catch (err) {
    console.error('POST /api/saved/reels/toggle error:', err);
    res.status(500).json({ error: 'Failed to toggle saved reel' });
  }
});

app.post('/api/saved/skin-reports', async (req, res) => {
  try {
    const { userId, skinType, concerns = [], summary, routineSteps = [] } = req.body as {
      userId?: string;
      skinType?: string;
      concerns?: string[];
      summary?: string;
      routineSteps?: string[];
    };
    if (!userId || userId === 'guest' || !skinType || !summary) {
      return res.status(400).json({ error: 'userId, skinType, and summary are required' });
    }
    const report = await prisma.skinReport.create({
      data: {
        userId,
        skinType,
        concerns,
        summary,
        routineSteps,
      },
    });
    res.status(201).json(report);
  } catch (err) {
    console.error('POST /api/saved/skin-reports error:', err);
    res.status(500).json({ error: 'Failed to save skin report' });
  }
});

app.delete('/api/saved/skin-reports/:id', async (req, res) => {
  try {
    await prisma.skinReport.delete({ where: { id: req.params.id } });
    res.json({ deleted: true });
  } catch (err) {
    console.error('DELETE /api/saved/skin-reports/:id error:', err);
    res.status(500).json({ error: 'Failed to delete skin report' });
  }
});

// 16. AI Curated Recipe Generator ("Cook It, Cart It")
app.post('/api/recipes/generate', aiLimiter, async (req, res) => {
  try {
    const {
      videoId,
      userId = 'guest',
      spiceLevel = 'Medium',
      dietary = [],
      servings = 2,
    } = req.body as {
      videoId: string;
      userId?: string;
      spiceLevel?: string;
      dietary?: string[];
      servings?: number;
    };

    if (!videoId) return res.status(400).json({ error: 'videoId is required' });

    const video = await prisma.video.findUnique({
      where: { id: videoId },
      include: { creator: true },
    });
    if (!video) return res.status(404).json({ error: 'Reel not found' });

    const ytMeta = await fetchYouTubeMeta(video.videoUrl);
    const ytTitle = ytMeta?.title || video.titleEn;
    const ytDescription = ytMeta?.description || video.captionEn || '';
    const ytTags = ytMeta?.tags || '';
    const sortedDietary = [...dietary].sort();

    const aiKey = hashInputs('recipe-gen', {
      videoId,
      ytTitle,
      spiceLevel,
      dietary: sortedDietary,
      servings,
    });

    // Check In-Memory Cache First
    const cachedAi = getAiCached(aiKey);
    if (cachedAi) return res.json(cachedAi);

    const storeProducts = await prisma.product.findMany({
      include: { offers: { where: { available: true } } },
      take: 60,
    });

    // Check PostgreSQL Cache Second (Persists Across Restarts & Saves Tokens)
    const dbCached = await prisma.generatedRecipe.findUnique({ where: { cacheKey: aiKey } });
    if (dbCached) {
      const matched = storeProducts.filter((p) => dbCached.matchedProductIds.includes(p.id));
      const payload = {
        id: dbCached.id,
        model: 'db-cache',
        videoTitle: dbCached.videoTitle,
        titleEn: dbCached.titleEn,
        titleKo: dbCached.titleKo,
        summaryEn: dbCached.summaryEn,
        summaryKo: dbCached.summaryKo,
        prepTimeMin: dbCached.prepTimeMin,
        cookTimeMin: dbCached.cookTimeMin,
        difficulty: dbCached.difficulty,
        ingredients: dbCached.ingredients,
        stepsEn: dbCached.stepsEn,
        stepsKo: dbCached.stepsKo,
        matchedProducts: matched.length ? matched : storeProducts.slice(0, 4),
      };
      setAiCached(aiKey, payload);
      return res.json(payload);
    }

    const catalogSummary = storeProducts.map((p) => ({
      id: p.id,
      name: p.nameEn,
      category: p.category,
      description: p.descriptionEn,
    }));

    const keys = getGeminiKeys();
    if (keys.length > 0) {
      const prompt = `You are NURI's Korean culinary chef & shopping curator for creator LOVE SOO.
Analyze the EXACT YouTube video title, description, and tags below to identify the exact Korean dish shown in the video (e.g., if it says #양념게장 / #spicy raw #crab, the recipe MUST be Yangnyeom Gejang / Spicy Marinated Raw Crab — NEVER invent a different dish like Japchae or noodles).

YouTube Video Title: "${ytTitle}"
YouTube Description: "${ytDescription}"
YouTube Tags: "${ytTags}"
Category: "${video.category}"

User Preferences:
- Servings: ${servings}
- Spice Level: ${spiceLevel}
- Dietary Restrictions: ${sortedDietary.length ? sortedDietary.join(', ') : 'None'}

Available NURI Store Products: ${JSON.stringify(catalogSummary)}

Create a detailed, authentic, step-by-step recipe (6 to 8 thorough, clear steps covering prep, sauce/marinade making, cooking or marinating, and plating) for the exact dish in the YouTube video, adapted to the user's spice level, dietary restrictions (with explicit substitution notes if needed, e.g. plant-based/halal swaps), and servings. Match only genuinely relevant ingredients, cookware, or tableware from the NURI Store Products list.
Respond ONLY with valid JSON (no markdown fences) in this exact shape:
{
  "titleEn": "Exact dish title in English",
  "titleKo": "Exact dish title in Korean",
  "summaryEn": "2 concise sentences introducing the dish from the video and how it was adapted.",
  "summaryKo": "Korean translation of summary",
  "prepTimeMin": 15,
  "cookTimeMin": 20,
  "difficulty": "Easy",
  "ingredients": [
    { "nameEn": "Ingredient name", "nameKo": "Korean name", "amount": "2 tbsp", "substitutionNoteEn": "Optional dietary swap note or null", "productId": "matching store product id or null" }
  ],
  "stepsEn": ["Detailed step 1...", "Detailed step 2...", "Detailed step 3...", "Detailed step 4...", "Detailed step 5...", "Detailed step 6..."],
  "stepsKo": ["상세 1단계...", "상세 2단계...", "상세 3단계...", "상세 4단계...", "상세 5단계...", "상세 6단계..."],
  "recommendedProductIds": ["matching store product id 1", "matching store product id 2"]
}`;

      for (const key of keys) {
        for (const model of GEMINI_TEXT_MODELS) {
          try {
            const geminiRes = await fetchWithTimeout(
              `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  contents: [{ parts: [{ text: prompt }] }],
                  generationConfig: { temperature: 0.35, maxOutputTokens: 1600 },
                }),
              },
              22000
            );
            if (!geminiRes.ok) continue;
          const json = (await geminiRes.json()) as any;
          const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
          const jsonMatch = rawText.match(/\{[\s\S]*\}/);
          if (!jsonMatch) continue;

          const parsed = JSON.parse(jsonMatch[0]);
          const recIds: string[] = Array.isArray(parsed.recommendedProductIds) ? parsed.recommendedProductIds : [];
          const ingIds: string[] = Array.isArray(parsed.ingredients)
            ? parsed.ingredients.map((i: any) => i.productId).filter(Boolean)
            : [];
          const allMatchedIds = Array.from(new Set([...recIds, ...ingIds]));
          const matchedProducts = storeProducts.filter((p) => allMatchedIds.includes(p.id));
          const finalProductIds = (matchedProducts.length ? matchedProducts : storeProducts.slice(0, 4)).map((p) => p.id);

          let savedId: string | undefined;
          const recipeData = {
            userId,
            videoTitle: ytTitle,
            titleEn: parsed.titleEn || ytTitle,
            titleKo: parsed.titleKo || video.titleKo,
            summaryEn: parsed.summaryEn || ytDescription,
            summaryKo: parsed.summaryKo || video.captionKo,
            prepTimeMin: Number(parsed.prepTimeMin) || 15,
            cookTimeMin: Number(parsed.cookTimeMin) || 20,
            difficulty: parsed.difficulty || 'Easy',
            ingredients: Array.isArray(parsed.ingredients) ? parsed.ingredients : [],
            stepsEn: Array.isArray(parsed.stepsEn) ? parsed.stepsEn : [],
            stepsKo: Array.isArray(parsed.stepsKo) ? parsed.stepsKo : [],
            matchedProductIds: finalProductIds,
          };

          try {
            const savedRecord = await prisma.generatedRecipe.upsert({
              where: { cacheKey: aiKey },
              update: recipeData,
              create: {
                ...recipeData,
                videoId,
                cacheKey: aiKey,
                spiceLevel,
                dietary: sortedDietary,
                servings,
              },
            });
            savedId = savedRecord.id;
          } catch (dbErr) {
            console.error('[Recipe DB Save Error]', dbErr);
          }

          const payload = {
            id: savedId,
            model,
            ...recipeData,
            matchedProducts: matchedProducts.length ? matchedProducts : storeProducts.slice(0, 4),
          };
          setAiCached(aiKey, payload);
          return res.json(payload);
          } catch {
            // Try Next Model / Key
          }
        }
      }
    }

    // Graceful Fallback If Gemini Key Is Missing Or Quota Is Reached
    const fallbackProducts = storeProducts
      .filter((p) => ['ingredients', 'cookware', 'tableware', 'snacks', 'drinks'].includes(p.category.toLowerCase()))
      .slice(0, 4);

    return res.json({
      model: 'fallback',
      videoTitle: ytTitle,
      titleEn: ytTitle,
      titleKo: video.titleKo,
      summaryEn: `Adapted for ${servings} servings at ${spiceLevel} spice${dietary.length ? ` (${dietary.join(', ')})` : ''}.`,
      summaryKo: `${servings}인분 기준(${spiceLevel} 맵기)으로 맞춤 조정된 레시피입니다.`,
      prepTimeMin: 10,
      cookTimeMin: 15,
      difficulty: 'Easy',
      ingredients: [
        { nameEn: 'Gochujang / Korean Sauce Base', nameKo: '순창 고추장 / 양념 베이스', amount: `${servings} tbsp`, substitutionNoteEn: dietary.includes('Vegan') ? 'Use 100% plant-based fermented gochujang' : null, productId: fallbackProducts[0]?.id || null },
        { nameEn: 'Toasted Sesame Oil', nameKo: '통참깨 참기름', amount: `${Math.max(1, Math.floor(servings / 2))} tbsp`, substitutionNoteEn: null, productId: fallbackProducts[1]?.id || null },
        { nameEn: 'Garlic & Scallions', nameKo: '다진 마늘 & 대파', amount: 'To taste', substitutionNoteEn: null, productId: null },
      ],
      stepsEn: [
        `Prep your base ingredients for ${servings} servings and heat your pan over medium heat.`,
        `Stir in the sauce adjusted for ${spiceLevel} spice level${dietary.length ? ` (${dietary.join(', ')} friendly)` : ''}.`,
        'Simmer until glossy and evenly coated, then finish with toasted sesame oil and scallions.',
        'Serve hot in a Korean stone pot or ceramic bowl.',
      ],
      stepsKo: [
        `${servings}인분 분량의 기본 재료를 손질하고 팬을 중불로 예열합니다.`,
        `${spiceLevel} 맵기에 맞춰 양념을 넣고 잘 볶아줍니다.`,
        '윤기가 돌 때까지 조린 뒤 참기름과 대파를 올려 마무리합니다.',
        '따뜻한 그릇에 담아 맛있게 즐기세요.',
      ],
      matchedProducts: fallbackProducts.length ? fallbackProducts : storeProducts.slice(0, 4),
    });
  } catch (err) {
    console.error('POST /api/recipes/generate error:', err);
    res.status(500).json({ error: 'Failed to generate curated recipe' });
  }
});

// 17. Korea Travel & Curated Souvenirs Planner
app.get('/api/travel/destinations', (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
  res.json({
    destinations: DESTINATIONS,
    souvenirs: SOUVENIRS,
    regionTravelTimes: REGION_TRAVEL_TIMES,
    taxFreeTips: TAX_FREE_TIPS,
  });
});

app.post('/api/travel/plan', aiLimiter, async (req, res) => {
  try {
    const {
      focusDestinationId = '',
      days = 5,
      travelers = 2,
      budgetTier = 'mid',
      interests = [],
    } = req.body as {
      focusDestinationId?: string;
      days?: number;
      travelers?: number;
      budgetTier?: 'budget' | 'mid' | 'luxury';
      interests?: string[];
    };

    const safeDays = Math.max(1, Math.min(10, Number(days) || 5));
    const safeTravelers = Math.max(1, Math.min(12, Number(travelers) || 2));
    const sortedInterests = [...interests].sort();

    const aiKey = hashInputs('travel-plan', {
      focusDestinationId,
      days: safeDays,
      travelers: safeTravelers,
      budgetTier,
      interests: sortedInterests,
    });
    const cachedAi = getAiCached(aiKey);
    if (cachedAi) return res.json(cachedAi);

    try {
      const dbCached = await prisma.travelPlan.findUnique({ where: { cacheKey: aiKey } });
      if (dbCached && dbCached.planJson) {
        const payload = { ...(dbCached.planJson as object), id: dbCached.id, cacheKey: aiKey, isSaved: dbCached.isSaved };
        setAiCached(aiKey, payload);
        return res.json(payload);
      }
    } catch (dbErr) {
      console.warn('[Travel DB Cache Lookup]', dbErr);
    }

    const destMap = Object.fromEntries(DESTINATIONS.map((d) => [d.id, d]));
    const souvMap = Object.fromEntries(SOUVENIRS.map((s) => [s.id, s]));

    const budgetSouvenirRange: Record<string, { en: string; ko: string }> = {
      budget: {
        en: `Approx. ₩${(40000 * safeTravelers).toLocaleString('en-US')} – ₩${(80000 * safeTravelers).toLocaleString('en-US')} total souvenir budget`,
        ko: `총 기념품 예상 예산 약 ₩${(40000 * safeTravelers).toLocaleString('en-US')} – ₩${(80000 * safeTravelers).toLocaleString('en-US')}`,
      },
      mid: {
        en: `Approx. ₩${(90000 * safeTravelers).toLocaleString('en-US')} – ₩${(180000 * safeTravelers).toLocaleString('en-US')} total souvenir budget`,
        ko: `총 기념품 예상 예산 약 ₩${(90000 * safeTravelers).toLocaleString('en-US')} – ₩${(180000 * safeTravelers).toLocaleString('en-US')}`,
      },
      premium: {
        en: `Approx. ₩${(150000 * safeTravelers).toLocaleString('en-US')} – ₩${(280000 * safeTravelers).toLocaleString('en-US')} total souvenir budget`,
        ko: `총 기념품 예상 예산 약 ₩${(150000 * safeTravelers).toLocaleString('en-US')} – ₩${(280000 * safeTravelers).toLocaleString('en-US')}`,
      },
      luxury: {
        en: `Approx. ₩${(250000 * safeTravelers).toLocaleString('en-US')} – ₩${(450000 * safeTravelers).toLocaleString('en-US')}+ total souvenir budget`,
        ko: `총 기념품 예상 예산 약 ₩${(250000 * safeTravelers).toLocaleString('en-US')} – ₩${(450000 * safeTravelers).toLocaleString('en-US')}+`,
      },
    };

    const hydratePlan = (rawDays: any[], titleEn: string, titleKo: string, summaryEn: string, summaryKo: string, model: string) => {
      const checklistIds = new Set<string>();
      const daysFormatted = rawDays.slice(0, safeDays).map((d, idx) => {
        const validDestIds: string[] = (Array.isArray(d.destinationIds) ? d.destinationIds : [])
          .filter((id: string) => Boolean(destMap[id]));
        const destinations = validDestIds.map((id) => destMap[id]);

        const rawSouvIds: string[] = (Array.isArray(d.souvenirIds) ? d.souvenirIds : [])
          .filter((id: string) => Boolean(souvMap[id]));

        // If AI Omitted Valid Souvenir IDs, Auto-Match Curated Souvenirs For Those Destinations
        const autoSouvIds = rawSouvIds.length
          ? rawSouvIds
          : SOUVENIRS.filter((s) => s.destinationIds.some((did) => validDestIds.includes(did)))
              .slice(0, 2)
              .map((s) => s.id);

        autoSouvIds.forEach((id) => checklistIds.add(id));

        return {
          day: idx + 1,
          region: d.region || destinations[0]?.region || 'Seoul',
          headlineEn: d.headlineEn || `Day ${idx + 1}: ${destinations.map((x) => x.nameEn).join(' & ')}`,
          headlineKo: d.headlineKo || `${idx + 1}일차: ${destinations.map((x) => x.nameKo).join(' & ')}`,
          transitNoteEn: d.transitNoteEn || '',
          transitNoteKo: d.transitNoteKo || '',
          activitiesEn: Array.isArray(d.activitiesEn) ? d.activitiesEn : [],
          activitiesKo: Array.isArray(d.activitiesKo) ? d.activitiesKo : [],
          destinations,
          souvenirs: autoSouvIds.map((id) => souvMap[id]).filter(Boolean),
        };
      });

      return {
        model,
        titleEn,
        titleKo,
        summaryEn,
        summaryKo,
        daysCount: safeDays,
        travelers: safeTravelers,
        budgetTier,
        souvenirBudget: budgetSouvenirRange[budgetTier] || budgetSouvenirRange.mid,
        days: daysFormatted,
        souvenirChecklist: Array.from(checklistIds).map((id) => souvMap[id]).filter(Boolean),
        taxFreeTips: TAX_FREE_TIPS,
      };
    };

    const keys = getGeminiKeys();
    if (keys.length > 0) {
      const destCatalog = DESTINATIONS.map((d) => ({
        id: d.id,
        name: d.nameEn,
        region: d.region,
        mustDo: d.mustDoEn,
        interests: d.interests,
      }));
      const souvCatalog = SOUVENIRS.map((s) => ({
        id: s.id,
        name: s.nameEn,
        destinationIds: s.destinationIds,
        priceRangeKrw: s.priceRangeKrw,
        luggageTag: s.luggageTag,
      }));

      const prompt = `You are NURI's Korea travel & souvenir planner.
STRICT GROUNDING RULES:
1. You MUST ONLY choose destinations by exact "id" from this curated list (NEVER invent places): ${JSON.stringify(destCatalog)}
2. You MUST ONLY choose souvenirs by exact "id" from this curated list (NEVER invent souvenirs or shops): ${JSON.stringify(souvCatalog)}
3. Cluster consecutive days by region using realistic inter-region travel times: ${JSON.stringify(REGION_TRAVEL_TIMES)}. Never bounce Seoul -> Jeju -> Seoul -> Busan in 3 days!
4. Keep daily pacing realistic (1–2 destinations per day max).

Trip Inputs:
- Focus / Starting Destination ID: ${focusDestinationId || 'None (best overall route)'}
- Trip Length: ${safeDays} days
- Travelers: ${safeTravelers}
- Budget Tier: ${budgetTier}
- Interests: ${sortedInterests.length ? sortedInterests.join(', ') : 'Balanced mix of food, culture & shopping'}

Respond ONLY with valid JSON (no markdown fences):
{
  "titleEn": "Trip itinerary title in English",
  "titleKo": "Trip itinerary title in Korean",
  "summaryEn": "2 concise sentences summarizing the regional route and pacing.",
  "summaryKo": "Korean summary",
  "days": [
    {
      "day": 1,
      "region": "Seoul",
      "headlineEn": "Day 1 headline",
      "headlineKo": "1일차 제목",
      "transitNoteEn": "Short realistic transit note if changing regions or empty string",
      "transitNoteKo": "Korean transit note or empty string",
      "destinationIds": ["seoul-myeongdong"],
      "activitiesEn": ["Morning: ...", "Afternoon: ...", "Evening: ..."],
      "activitiesKo": ["오전: ...", "오후: ...", "저녁: ..."],
      "souvenirIds": ["kbeauty-sheet-mask-set"]
    }
  ]
}`;

      for (const key of keys) {
        for (const model of GEMINI_TEXT_MODELS) {
          try {
            const geminiRes = await fetchWithTimeout(
              `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  contents: [{ parts: [{ text: prompt }] }],
                  generationConfig: { temperature: 0.35, maxOutputTokens: 2000 },
                }),
              },
              24000
            );
            if (!geminiRes.ok) continue;
          const json = (await geminiRes.json()) as any;
          const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
          const jsonMatch = rawText.match(/\{[\s\S]*\}/);
          if (!jsonMatch) continue;
          const parsed = JSON.parse(jsonMatch[0]);
          if (!Array.isArray(parsed.days) || !parsed.days.length) continue;

          const payload = {
            ...hydratePlan(
              parsed.days,
              parsed.titleEn || `${safeDays}-Day Curated Korea Itinerary`,
              parsed.titleKo || `${safeDays}일 맞춤형 한국 여행 코스`,
              parsed.summaryEn || 'Clustered by region for realistic pacing and local souvenir stops.',
              parsed.summaryKo || '이동 동선을 최소화해 권역별로 구성한 맞춤 일정입니다.',
              model
            ),
            cacheKey: aiKey,
          };

          try {
            await prisma.travelPlan.upsert({
              where: { cacheKey: aiKey },
              update: {
                titleEn: payload.titleEn,
                titleKo: payload.titleKo,
                summaryEn: payload.summaryEn,
                summaryKo: payload.summaryKo,
                planJson: payload as any,
              },
              create: {
                userId: 'guest',
                cacheKey: aiKey,
                focusDestinationId,
                daysCount: safeDays,
                travelers: safeTravelers,
                budgetTier,
                interests: sortedInterests,
                titleEn: payload.titleEn,
                titleKo: payload.titleKo,
                summaryEn: payload.summaryEn,
                summaryKo: payload.summaryKo,
                planJson: payload as any,
                isSaved: false,
              },
            });
          } catch (dbErr) {
            console.warn('[Travel DB Cache Save]', dbErr);
          }

          setAiCached(aiKey, payload);
          return res.json(payload);
          } catch {
            // Try Next Model / Key
          }
        }
      }
    }

    // Deterministic Region-Clustered Fallback Plan
    const focusDest = focusDestinationId ? destMap[focusDestinationId] : null;
    const orderedRegions = focusDest
      ? [focusDest.region, ...['Seoul', 'Busan', 'Gyeongju', 'Jeonju', 'Jeju', 'Gangwon'].filter((r) => r !== focusDest.region)]
      : ['Seoul', 'Jeonju', 'Gyeongju', 'Busan', 'Jeju', 'Gangwon'];

    const pool: typeof DESTINATIONS = [];
    for (const r of orderedRegions) {
      const regionDests = DESTINATIONS.filter((d) => d.region === r);
      if (focusDest && r === focusDest.region) {
        pool.push(focusDest, ...regionDests.filter((d) => d.id !== focusDest.id));
      } else {
        pool.push(...regionDests);
      }
    }

    const fallbackDays = Array.from({ length: safeDays }, (_, i) => {
      const d = pool[i % pool.length];
      const prev = i > 0 ? pool[(i - 1) % pool.length] : null;
      const changingRegion = prev && prev.region !== d.region;
      const transitKey = changingRegion
        ? Object.keys(REGION_TRAVEL_TIMES).find((k) => k.includes(prev.region) && k.includes(d.region))
        : undefined;
      return {
        day: i + 1,
        region: d.region,
        headlineEn: `Day ${i + 1}: ${d.nameEn}`,
        headlineKo: `${i + 1}일차: ${d.nameKo}`,
        transitNoteEn: transitKey ? `Travel from ${prev!.region} to ${d.region} (${REGION_TRAVEL_TIMES[transitKey]})` : '',
        transitNoteKo: transitKey ? `${prev!.regionKo}에서 ${d.regionKo} 이동 (${REGION_TRAVEL_TIMES[transitKey]})` : '',
        destinationIds: [d.id],
        activitiesEn: d.mustDoEn.map((m, idx) => `${idx === 0 ? 'Morning' : idx === 1 ? 'Afternoon' : 'Evening'}: ${m}`),
        activitiesKo: d.mustDoKo.map((m, idx) => `${idx === 0 ? '오전' : idx === 1 ? '오후' : '저녁'}: ${m}`),
        souvenirIds: SOUVENIRS.filter((s) => s.destinationIds.includes(d.id)).map((s) => s.id),
      };
    });

    return res.json({
      ...hydratePlan(
        fallbackDays,
        `${safeDays}-Day Korea Route${focusDest ? ` · ${focusDest.nameEn}` : ''}`,
        `${safeDays}일 한국 여행 코스${focusDest ? ` · ${focusDest.nameKo}` : ''}`,
        `Clustered by region for ${safeTravelers} traveler(s) on a ${budgetTier} budget.`,
        `${safeTravelers}인 ${budgetTier} 예산에 맞춰 권역별로 구성한 한국 여행 일정입니다.`,
        'fallback'
      ),
      cacheKey: aiKey,
    });
  } catch (err) {
    console.error('POST /api/travel/plan error:', err);
    res.status(500).json({ error: 'Failed to generate travel plan' });
  }
});

app.get('/api/travel/saved', async (req, res) => {
  try {
    const userId = ((req.query.userId as string | undefined) || '').trim();
    const rows = await prisma.travelPlan.findMany({
      where: {
        isSaved: true,
        ...(userId && userId !== 'guest' ? { OR: [{ userId }, { userId: 'guest' }] } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
    res.json(
      rows.map((r) => ({
        ...(r.planJson as object),
        id: r.id,
        cacheKey: r.cacheKey,
        isSaved: true,
        createdAt: r.createdAt,
      }))
    );
  } catch (err) {
    console.error('GET /api/travel/saved error:', err);
    res.status(500).json({ error: 'Failed to load saved travel plans' });
  }
});

app.post('/api/travel/save', async (req, res) => {
  try {
    const { userId = 'guest', cacheKey, plan } = req.body as {
      userId?: string;
      cacheKey?: string;
      plan?: any;
    };
    if (!plan || !cacheKey) {
      return res.status(400).json({ error: 'cacheKey and plan are required' });
    }
    const saved = await prisma.travelPlan.upsert({
      where: { cacheKey },
      update: {
        userId,
        isSaved: true,
        planJson: plan,
      },
      create: {
        userId,
        cacheKey,
        focusDestinationId: plan.focusDestinationId || '',
        daysCount: Number(plan.daysCount) || 5,
        travelers: Number(plan.travelers) || 2,
        budgetTier: plan.budgetTier || 'mid',
        interests: Array.isArray(plan.interests) ? plan.interests : [],
        titleEn: plan.titleEn || 'Korea Travel Plan',
        titleKo: plan.titleKo || '한국 여행 일정',
        summaryEn: plan.summaryEn || '',
        summaryKo: plan.summaryKo || '',
        planJson: plan,
        isSaved: true,
      },
    });
    res.json({ saved: true, id: saved.id, cacheKey: saved.cacheKey });
  } catch (err) {
    console.error('POST /api/travel/save error:', err);
    res.status(500).json({ error: 'Failed to save travel plan' });
  }
});

const server = app.listen(PORT, () => {
  console.log(`NURI backend running on http://localhost:${PORT}`);
  console.log(`[Gemini] Loaded ${getGeminiKeys().length} API key(s) from environment`);
  console.log(`[Wearo] Loaded ${getWearoKeys().length} API key(s) from environment`);
});

// Graceful Shutdown Handler For Zero-Downtime Restarts
function shutdown(signal: string) {
  console.log(`[Server] Received ${signal}, closing gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
