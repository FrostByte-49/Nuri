# NURI (누리) - Business Model

**Creator Partner:** LOVE SOO  
**Live Storefront:** `https://trynuri.vercel.app` <br>
**API:** `https://nuri-g8ao.onrender.com`

---

<br>

## 1. Value Proposition & Audience–Product Fit
LOVE SOO's audience watches short-form K-culture, Korean food, snack, and K-beauty content across YouTube Shorts, Instagram Reels, and TikTok, but faces two friction points:
1. **Fragmented discovery-to-purchase:** Viewers see a serum, snack, or pantry staple in a 30-second Short and cannot tell which local retailer ships it to their country.
2. **Sponsorship ceiling for creators:** Traditional brand deals pay one-off fees without recurring ownership or attribution across global viewers.

**NURI** solves both by turning creator short-form content into a **bilingual (EN / 한국어), country-aware affiliate storefront** (`IN`, `US`, `GB`, `CA`, `KR`) paired with AI K-Beauty skin analysis and K-Fashion virtual try-on—with **zero inventory, zero warehousing, and zero fulfillment risk**.

<br>

## 2. Pricing & Consumer Model
- **Consumer Access:** **100% Free** to browse `/shop`, `/reels`, `/magazine`, save items in `/myspace` (Profile), and use AI K-Beauty Skin Advisor & K-Fashion Virtual Try-On.
- **No Price Markup:** Consumers check out directly on verified global and regional retailers (**Amazon**, **Olive Young Global**, **Coupang**, **H Mart**) via `/go/:offerId` at the retailer's native price, displayed in localized currency (`currency.ts`).

<br>

## 3. Revenue Structure
| Stream | Mechanism | Economics & Attribution |
|---|---|---|
| **1. Affiliate Commissions (Primary)** | Outbound clicks routed through `/go/:offerId` append affiliate tags (e.g., `tag=nuristore-21` for `amazon.in`) and log `ClickEvent` (`productId`, `offerId`, `videoId`, `source`, `country`). | **3%–10% commission** depending on category & retailer (K-Beauty/Skincare & Fashion typically 6%–10%). Baseline model in `dailyAggregate.ts`: `4%` conversion × `$30` AOV × `6%` commission = **`$0.072` per click**. |
| **2. Featured Brand Placements** | Curated hero slots in `/shop`, pinned product tags in `/reels`, and editorial features in `/magazine`. | Fixed monthly/campaign fee from emerging K-beauty & K-fashion brands seeking US/IN/global distribution. |
| **3. AI Lead-Gen & Routine Bundles** | Personalized product recommendations from `POST /api/kbeauty/analyze` and `POST /api/kfashion/tryon` link directly to high-intent retail offers. | Higher click-to-purchase conversion (6%–8% target) compared to passive browsing. |

### Unit Economics & Break-Even Math
Using the implemented baseline in `dailyAggregate.ts` (`4%` conversion × `$30` AOV × `6%` commission = **`$0.072` EPC**):
- **MVP Break-Even (`$17/mo` burn):** `$17 ÷ $0.072 = 237 outbound clicks/month` (`~8 clicks/day`).
- **Growth Break-Even (`$150/mo` burn):** `$150 ÷ $0.072 = 2,084 outbound clicks/month` (`~70 clicks/day`).

| Monthly Storefront Clicks | Baseline EPC (`$0.072`) | Net Margin (`$150/mo` Growth Burn) |
|---|---|---|
| **10,000 clicks/mo** | `$720 / mo` | `$570 / mo` (`79%` margin) |
| **50,000 clicks/mo** | `$3,600 / mo` | `$3,450 / mo` (`96%` margin) |
| **150,000 clicks/mo** | `$10,800 / mo` | `$10,650 / mo` (`98.6%` margin) |

*Per Extriver Hackathon terms, contracted net revenue is shared **20% to the winning team for 24 months** post-launch alongside creator distribution.*

### Repeat Purchase & Retention Mechanics
- **Skincare Replenishment Loop:** K-Beauty consumables (essences, sunscreens) naturally replenish every `45–60` days; saved items in `/myspace` (Profile) and `RoutineChatWidget` follow-ups bring users back for repeat outbound purchases.
- **Weekly Editorial & Reel Cadence:** Automated RSS sync in `/magazine` and new LOVE SOO Shorts in `/reels` give followers a recurring reason to return weekly.
- **Optional Future SaaS Upside:** Once traffic scales, NURI can layer an optional `$4.99/mo` **NURI Club** tier (unlimited AI virtual try-ons + saved multi-step skin tracking) without paywalling core shopping.

<br>

## 4. Projected Monthly Operating Costs
Because NURI holds no inventory and offloads media to Cloudinary & YouTube, fixed burn is minimal:

| Component | MVP / Launch Tier | Growth Tier (50K+ MAU) | Cost-Control Mechanism in Codebase |
|---|---|---|---|
| **Frontend Hosting (Vercel)** | `$0 / mo` (Hobby) | `$20 / mo` (Pro) | Route-level `React.lazy` splitting & 30s client `apiGet` cache. |
| **Backend API (Render)** | `$0–$7 / mo` (Starter, covered by `$50` hackathon credits) | `$25 / mo` (Standard) | Bounded in-memory TTL caches (`15–60s`) reduce DB/CPU load. |
| **Database (Supabase Postgres)** | `$0 / mo` (Free) | `$25 / mo` (Pro + PITR) | Transaction Pooler (`:6543`) + query `take` limits (`50–100`). |
| **Media CDN (Cloudinary + YouTube)** | `$0 / mo` | `$0–$20 / mo` | Zero video bytes proxied through Render backend. |
| **AI APIs (Gemini + Wearo)** | `$0–$10 / mo` | `$25–$60 / mo` | **SHA-256 input-hash cache** (30m TTL) + `15 req/min` AI rate limit + multi-key rotation. |
| **Total Monthly Burn** | **`$0 – $17 / mo`** | **`$95 – $150 / mo`** | Break-even at **~250–1,400 affiliate clicks/month**. |

<br>

## 5. Competitor Comparison

| Capability | **NURI** | **Linktree / Beacons** | **LTK / ShopMy** | **Olive Young Global** | **Amazon Storefront** |
|---|---|---|---|---|---|
| **Country-Aware Retailer Routing** | **Yes** (`IN`, `US`, `GB`, `CA`, `KR`) | No (static links) | Partial (US/EU heavy) | Single store only | Region-locked per domain |
| **Shoppable Reels + YouTube Shorts** | **Yes** (Cloudinary + YT embeds + product tray) | Link list only | Static posts/stories | No creator reels | Basic Inspire feed |
| **AI Skin Advisor & Virtual Try-On** | **Yes** (Gemini Vision + Wearo VTON) | No | No | No | No |
| **Bilingual EN / 한국어 UX** | **Yes** (Persistent toggle) | No | English-first | Partial | Local site only |
| **Creator Click Analytics** | **Yes** (`ClickEvent` + `DailyClickStat`) | Basic link clicks | Delayed network reports | No creator portal | Basic Associates report |

<br>

## 6. Growth Strategy
1. **Phase 1 — Creator Funnel Activation:** Embed NURI `/reels` and `/shop` links in LOVE SOO's YouTube Shorts descriptions, Instagram bio, and TikTok pinned comments to capture high-intent viewers immediately after watching.
2. **Phase 2 — SEO & Editorial Flywheel:** Leverage `index.html` Open Graph/JSON-LD metadata, `robots.txt`, `sitemap.xml`, and automated K-pop/K-culture RSS sync in `/magazine` (`GET /api/magazine`) to capture organic search traffic for trending K-beauty & K-culture queries.
3. **Phase 3 — Retention & Multi-Creator Expansion:** Use Supabase Auth + persistent `/myspace` (saved products, reels, and skin analysis history) to drive repeat visits, then onboard additional Extriver creator partners using the multi-creator `Creator` data model and `/creator` analytics dashboard.

---

## 7. Alignment With Hackathon Judging Criteria (`Q.01`–`Q.04`)
- **Q.01 (Will customers pay?):** Consumers pay verified retailers directly (Amazon, Olive Young Global, Coupang, H Mart) at zero markup, while NURI monetizes high-intent affiliate clicks (`$0.072` baseline EPC) and brand placements.
- **Q.02 (Why LOVE SOO's followers?):** Directly answers LOVE SOO's brief (*"Instagram Shorts that share K-culture, or an Amazon-style product site"*) by linking her YouTube Shorts & K-beauty reels to country-specific retailers (`IN`, `US`, `GB`, `CA`, `KR`).
- **Q.03 (Differentiation):** Combines shoppable Shorts/reels, country-aware affiliate routing, bilingual EN/한국어 UI, and AI Skin Advisor + Virtual Try-On in one zero-inventory platform.
- **Q.04 (Long-term trend fit):** Rides sustained global demand for K-beauty, K-fashion, and K-pop culture with automated RSS editorial updates and a multi-creator database schema.
