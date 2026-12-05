# NURI (누리) - Technical Documentation

**Production Frontend:** `https://trynuri.vercel.app` (Vercel)  
**Production Backend API:** `https://nuri-g8ao.onrender.com` (Render Web Service)  
**Database:** PostgreSQL on Supabase (Transaction Pooler `:6543`)

---

<br>

## 1. Technologies Used

### Frontend (`Nuri_/frontend`)
- **Framework & Language:** React `19.0.0`, TypeScript `5.6.2`, Vite `6.0.5`
- **Routing & State:** `react-router-dom` `7.1.1` (route-level `React.lazy` + `Suspense`), React Context (`AppContext.tsx` with `localStorage` persistence for `nuri_lang`, saved products, and saved reels)
- **Styling & Animation:** Tailwind CSS `4.0.0` (`@tailwindcss/vite`), GSAP `3.15.1` (ScrollTrigger 3D hanging rail & scroll scenes), `lucide-react` `0.468.0`
- **Authentication:** `@supabase/supabase-js` `2.120.0` (Email/Password + Google OAuth)

### Backend (`Nuri_/backend`)
- **Runtime & Framework:** Node.js, Express `4.21.2`, TypeScript `5.7.2`
- **ORM & Database:** Prisma `6.0.0` (`@prisma/client`) + PostgreSQL (`Supabase`)
- **Security & Middleware:** `helmet` `8.0.0`, `cors` `2.8.5`, `express-rate-limit` `7.5.0`, `dotenv` `16.4.7`
- **AI & External Services:**
  - **Google Gemini API** (`gemini-3.1-flash-lite` + Vision & image-gen models with multi-key rotation)
  - **Wearo VTON API** (`https://api.wearo.io/functions/v1/tryon-api`) for K-Fashion virtual try-on
  - **Media Offloading:** Cloudinary CDN (`.mp4` skincare reels & hero assets) and YouTube IFrame Embeds (LOVE SOO Shorts)

<br>

## 2. Core System Architecture

```text
[Browser / Mobile SPA on Vercel (https://trynuri.vercel.app)]
   │  ├── Static Routes & Lazy Chunks (/shop, /reels, /magazine, /myspace, /creator, /auth)
   │  ├── Supabase Auth (Google OAuth + Session Persistence)
   │  ├── Media Streaming: Direct from Cloudinary CDN & YouTube Embeds (bypasses backend)
   │  └── Client 30s TTL Cache + AbortSignal Timeouts (src/lib/api.ts)
   ▼
[Express REST API on Render (https://nuri-g8ao.onrender.com)]
   │  ├── Middleware: trust proxy, helmet(), CORS allowlist, 6mb JSON limit
   │  ├── Rate Limiters: apiLimiter (180/min), goLimiter (60/min), aiLimiter (15/min)
   │  ├── Bounded Caches: Catalog TTL Cache (15–60s) + SHA-256 AI Cache (30m)
   │  └── External Timeouts: fetchWithTimeout() (15s AbortSignal) -> Gemini / Wearo / RSS
   ▼
[Supabase PostgreSQL (Transaction Pooler :6543) + Prisma ORM]
```

### Key API Endpoints (`Nuri_/backend/src/index.ts`)
- **`GET /health`:** Executes `SELECT 1` against Postgres; returns DB connectivity status.
- **`GET /api/reels`:** Returns reels (`take: 50`) with creator, dish, and timestamped `VideoProductTag` offers.
- **`GET /api/products`:** Filters by `category` and case-insensitive `search` (`take: 100`) with active `ProductOffer` rows.
- **`GET /api/magazine`:** Syncs K-pop/K-culture RSS feeds under an in-flight lock (`magazineSyncPromise`) if fewer than 6 posts exist (`take: 50`).
- **`GET /go/:offerId`:** Logs `ClickEvent` (`productId`, `offerId`, `videoId`, `source`, `country`), appends affiliate tag (`tag=nuristore-21` on `amazon.in`), and issues an HTTP redirect.
- **`GET /api/dashboard`:** Aggregates total clicks, country breakdown, top products, and top reels.
- **`POST /api/kbeauty/analyze` & `/api/kbeauty/chat`:** Gemini Vision skin analysis & routine chat with catalog product recommendations and graceful fallback.
- **`POST /api/kfashion/tryon`:** Wearo virtual try-on with Gemini image-gen & stylist note fallback.
- **`POST /api/admin/*`:** Protected by `x-admin-secret` header; invalidates relevant response cache prefixes on write.

### Database Schema (`Nuri_/backend/prisma/schema.prisma`)
Core models: `Creator`, `Dish`, `Recipe`, `Product`, `ProductOffer`, `Video`, `VideoProductTag`, `Collection`, `ClickEvent`, `DailyClickStat`, and `MagazinePost`. Foreign keys on `VideoProductTag`, `ProductOffer`, `IngredientProduct`, and `ClickEvent` use `onDelete: Cascade` with indexes on `videoId`, `productId`, `country`, and `createdAt`.

<br>

## 3. Scalability & Crowd-Spike Resilience

1. **Reverse-Proxy IP Accuracy:** `app.set('trust proxy', 1)` ensures `express-rate-limit` tracks individual client IPs behind Render's proxy rather than throttling all users under a single load-balancer IP.
2. **Tiered Rate Limiting:**
   - `apiLimiter`: `180 req/min` per IP on `/api/*`
   - `goLimiter`: `60 req/min` per IP on `/go/:offerId`
   - `aiLimiter`: `15 req/min` per IP on `/api/kbeauty/*` and `/api/kfashion/*` to protect AI quotas and memory from base64 bursts.
3. **Multi-Layer Caching:**
   - **Frontend (`api.ts`):** `30s` in-memory `apiGet` cache (`100` max entries) prevents duplicate requests when switching tabs.
   - **HTTP Headers:** Public `GET` endpoints return `Cache-Control: public, max-age=30..60, stale-while-revalidate=120..300`.
   - **Backend Catalog Cache:** Bounded `200`-entry TTL cache (`15–60s`) for `/api/reels`, `/api/products`, `/api/collections`, `/api/magazine`, and `/api/dashboard`, invalidated on admin writes.
   - **Exact-Input SHA-256 AI Cache:** Bounded `60`-entry (`30 min` TTL) cache keyed by `SHA-256` of full request inputs (`productId` + `garmentImageUrl` + `personImage` for Try-On; `skinType` + `concerns` + `imageBase64` for Skin Advisor). Identical inputs return cached results instantly; any input change triggers a fresh AI call.
4. **Stampede & Hang Protection:**
   - `magazineSyncPromise` prevents concurrent RSS sync stampedes.
   - `fetchWithTimeout()` enforces `15s` `AbortSignal.timeout` on all external Gemini, Wearo, image, and RSS calls.
   - Frontend `apiGet` (`20s`) and `apiPost` (`30s`) enforce client-side `AbortSignal` timeouts.
5. **Frontend Bundle Splitting (`App.tsx`):** Secondary routes (`/shop`, `/reels`, `/magazine`, `/myspace`, `/creator`, `/auth`) are lazy-loaded via `React.lazy()`, reducing the initial entry chunk to `678.16 kB` (`212.93 kB` gzipped).

<br>

## 4. Operations, CI/CD, Resilience & Maintenance (DevOps Plan)

- **Scaling Path:**
  - Frontend on **Vercel** scales globally at the edge automatically.
  - Backend on **Render** (`https://nuri-g8ao.onrender.com`) runs statelessly; vertical/horizontal scaling is configurable via Render instance settings. When scaling beyond 1 backend instance, the in-memory `responseCache`, `aiCache`, and `express-rate-limit` store can be swapped to **Redis** so all instances share rate limits and cached AI responses.
- **CI/CD Pipeline:**
  - `.github/workflows/ci.yml` runs automated typecheck and build verification on push/PR.
  - **Vercel** auto-deploys `Nuri_/frontend` on push with `vercel.json` SPA rewrites (`/(.*) → /index.html`).
  - **Render** auto-deploys `Nuri_/backend` (`npm install && npx prisma generate && npm run build`) and gates traffic on `/health`.
- **Monitoring & Logging:**
  - `GET /health` executes `SELECT 1` against Postgres and returns `{ status, db, timestamp }` for Render health checks and uptime monitors.
  - Structured backend logs (`[Gemini]`, `[Wearo]`, `[Magazine RSS]`, `[Server]`) surface upstream quota or feed errors. *(Post-launch addition: attach Render/UptimeRobot alerting + Sentry error tracking for proactive paging.)*
- **Resilience & Rollback Plan:**
  - **Traffic Spike Protection:** Tiered rate limits (`180/min` API, `60/min` `/go`, `15/min` AI), bounded caches, `15s` external `AbortSignal` timeouts, and `SIGTERM`/`SIGINT` graceful shutdown (`server.close()` + `prisma.$disconnect()`).
  - **Zero-Downtime Rollback:** Both **Vercel** (instant deployment promotion) and **Render** (one-click rollback to previous build) allow rolling back a bad release in under 60 seconds.
- **Maintenance, Security & Backups:**
  - **Database Backups:** Hosted on **Supabase Postgres** (Pro tier enables automated daily backups + Point-in-Time Recovery); `prisma/seed.ts` is strictly non-destructive (`upsert` only, zero `deleteMany()`).
  - **Key & Patch Management:** API keys (`GEMINI_API_KEY_*`, `WEARO_API_KEY_*`, `ADMIN_SECRET`) are managed via Render/Vercel environment variables for zero-code rotation; dependencies are audited via `npm audit` and GitHub CI.
  - **SEO & Crawler Operations:** `index.html` (Open Graph, Twitter Card, JSON-LD `WebSite`), `public/robots.txt`, and `public/sitemap.xml` are bundled into `dist/` for search indexing.
