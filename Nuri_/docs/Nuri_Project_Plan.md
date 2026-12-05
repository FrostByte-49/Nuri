# NURI: Refined Project Plan (v2)

*Watch it, cook it, shop it. Shoppable food reels from LOVE SOO's kitchen to yours.*

Project for Extriver Hack the Audience (Creator-to-CEO Hackathon). Creator partner: LOVE SOO. Status: MVP / hackathon prototype. Submissions close Dec 5, 2026.

## 1. What changed from v1

| Area | v1 | v2 |
| --- | --- | --- |
| Scope | Korean lifestyle: food, beauty, fashion, culture | Food-first: shoppable food reels, recipes, kitchen and pantry products |
| Audience | Global, special attention to India | Global mix. Country-aware shopping replaces the India focus |
| Hero feature | Content-to-commerce across four categories | Shoppable reels with timestamp-tagged products plus recipe-to-shopping-list |
| Navigation | Home, Discover, Food, Shop, My Space | Home, Reels, Recipes, Shop, My Space (Discover and Food merged) |
| Product categories | K-beauty, fashion, lifestyle, food | Ingredients, snacks, non-alcoholic drinks, cookware, tableware |
| Content targets | About 120 items across many categories | About 12 reels, 7 recipes, 30 products, densely linked |
| Business model | Affiliate and brand partnerships, no numbers | Funnel model with scenarios, growth levers, creator dashboard |
| DevOps | Deploy on Render | CI/CD, health checks, caching, load test, Render Workflows jobs |
| Creator tooling | None | Lightweight creator tagging tool and earnings dashboard |

**Why food-first:** most of LOVE SOO's Instagram is food, and no beauty, fashion or K-culture reels exist. Her hackathon note asks for an Instagram-style shorts feed and an Amazon-style product site. A shoppable reel feed delivers both and is honest about her actual content. Beauty, fashion and other creators become the expansion story, not launch scope.

## 2. Project overview

**Name:** NURI (누리), meaning world.

**Working tagline options** (pick one):

- From her reels to your kitchen.
- Watch it. Cook it. Shop it.
- A World of Korean Food. (keeps the original brand line, narrowed to food)

**Korean tagline (to be reviewed by a native speaker):** 릴스에서 내 주방까지.

**Platform:** responsive web app, mobile-first. **Languages:** English and Korean (UI and flagship content). More languages are an extensibility point only.

**One-line value proposition:** NURI turns a food reel into a dish guide, a recipe, and a shopping list, so followers can cook what they watch.

**Vision:** the place where creator-led food content becomes a cooked meal and a purchase, starting with Korean food and expanding to more creators and categories.

## 3. The problem

- People watch a Korean dish on a reel but cannot find a reliable recipe.
- They do not know the ingredient names, which products to buy, or what is a safe substitute.
- Korean ingredients are hard to find outside Korea, and every retailer ships to different countries.
- Saved reels pile up with no way to get back to the products or recipes mentioned in them.
- Creators get views and sponsorship fees but own none of the commerce their audience generates. LOVE SOO's channel has 593K YouTube subscribers and 123.6M lifetime views, yet Socialblade estimates her ad income at only a few thousand to tens of thousands of dollars a year (a rough estimate).

## 4. The solution: four connected steps

1. **Watch:** a vertical reel feed of LOVE SOO's food videos.
2. **Learn:** a dish context card with origin, taste, and how it is eaten.
3. **Cook:** a recipe with a servings scaler, ingredients, and steps.
4. **Shop:** a consolidated shopping list and a Shop this reel tray with country-aware buy links.

### Flagship user journey (the demo)

1. User opens Reels and watches a tteokbokki reel.
2. A tray at the bottom updates as the video plays: at 0:12 gochujang, at 0:25 rice cakes, at 0:40 the pan.
3. User taps Recipe, sets servings to 4, and sees the scaled ingredient list and steps.
4. User taps Build shopping list. NURI merges the ingredients and shows buy links for retailers that ship to the user's country.
5. User taps a link. NURI logs the click against the source reel and redirects to the retailer.
6. User saves the reel and the list to My Space.
7. In the creator dashboard, LOVE SOO sees clicks and estimated earnings by reel, product, and country.

This one journey must be polished end to end before anything else is added.

## 5. Audience

### What we know

- LOVE SOO: 593K YouTube subscribers, 123.6M lifetime views, 356 videos (Socialblade, as of Dec 2, 2026). Recent YouTube pull is about 306K views in 30 days with no new uploads in the last 14 days. Her active platform for new clips appears to be Instagram.
- Per the hackathon page, the five creators together reach 3M+ followers.
- Her audience is a global mix. It is not primarily Indian, so the India framing is dropped.
- Socialblade country ranks reflect the channel's listed country. They are not audience geography.

### What we need (audience research page, 1 to 2 pages)

- Audience geography, age and gender from anonymized follower data (ask Extriver).
- Her last 50 to 100 reels tagged by dish type, with engagement by tag. This sets the recipe and product mix.
- Top comment themes: recipe requests, ingredient questions, where to buy.
- Evidence that followers already ask for recipes and products. Screenshots of real comments are strong proof for the Audience-Product Fit score.

### Audience segments

- **Korean food explorers:** want to try dishes they see in her reels.
- **Home cooks abroad:** can find a recipe but not the ingredients locally.
- **Snack and instant-food fans:** want to know what to buy and where.
- **Newcomers:** need simple explanations of dishes, names, and how to eat them.
- **Kitchen shoppers:** interested in cookware and tableware seen in the videos.

## 6. Core features

### 6.1 Reels (hero)

- Vertical swipe feed with autoplay, mute control, and captions.
- Shop this reel tray, driven by timestamped product tags (see section 9).
- Buttons: view recipe, save, share.
- Filters by dish type, such as street food, comfort food, snacks, and desserts.
- Related reels.

### 6.2 Recipes

- Dish context card: origin, flavor profile, how it is eaten.
- Recipe page: time, difficulty, servings scaler, ingredients, and steps.
- Ingredient links: each ingredient maps to a product where one exists, plus substitution notes for hard-to-find items.
- Dietary information only where manually verified and marked as such. Never guess allergens.
- Linked reels showing the dish being made.

### 6.3 Shop

- Curated catalogue of about 30 products: Korean pantry staples, sauces, snacks, instant noodles, non-alcoholic drinks, cookware, tableware.
- Product detail pages with a Seen in reel link, related recipes, and affiliate buttons.
- Clear affiliate disclosure on every page that has buy links.
- Alcohol is excluded from the MVP (age gating and regional rules).

### 6.4 Shopping list builder (differentiator)

- Choose one or more recipes and servings. NURI merges duplicate ingredients and quantities.
- Detects the user's country (with a manual override) and shows only retailers that ship there.
- Each line has a buy link and a substitute suggestion where applicable.
- Export or share as text.

### 6.5 My Space

- Saved reels, recipes, products, and shopping lists.
- Language preference.
- MVP: stored in the browser (localStorage). Stretch: Supabase Auth with cloud sync.

### 6.6 Creator dashboard and tagging tool (differentiator)

- A lightweight protected admin where the creator or team links a reel to a dish, recipe, and timestamped products.
- Dashboard: clicks, estimated commission, and top reels, products, and countries over time.
- This is the Creator to CEO proof point. It also answers creator-dependency risk, because a new creator is onboarded by adding reels and tags.

### 6.7 Bilingual experience

- English and Korean switcher in the header, preference remembered.
- Translate the UI and flagship content (reel captions, dish cards, and recipes).
- Keep Korean dish and ingredient names alongside English, for example tteokbokki (떡볶이).

### 6.8 Ask NURI assistant (stretch, only if reliable)

- Answers questions such as Can I make this less spicy? using only NURI's curated recipes.
- Refuses or flags anything not covered, especially allergens and dietary claims.
- Cut it if it cannot be made trustworthy. It must not block the core flow.

## 7. Navigation

| Tab | Purpose |
| --- | --- |
| Home | Featured reels, LOVE SOO's Picks, featured recipes, shopping collections |
| Reels | Vertical shoppable feed |
| Recipes | Dish guides and recipes |
| Shop | Product catalogue and shopping lists |
| My Space | Saved items and preferences |

Mobile: bottom tab bar. Desktop: top navigation. The dashboard lives in a separate protected route.

## 8. Content strategy

Launch curated, with no user-generated content.

| Content | Target |
| --- | --: |
| Food reels, fully tagged | 12 |
| Recipes, each linked to at least one reel | 7 |
| Dish context cards | 7 |
| Products, each linked to a recipe or reel | 30 |
| Collections (for example Snack Run, Stone Pot Basics) | 3 |

Quality and links matter more than volume. Every reel must link to one recipe and at least two products, and every recipe ingredient should have a product or a substitution note.

**Culture through food:** dish origin, holiday foods, street-food etiquette, convenience-store snacks. Use only what her real content supports.

**LOVE SOO's Picks vs NURI Editorial:** label clearly. Picks are products she has confirmed. Everything else is NURI Editorial. No implied endorsements.

**Suggested first recipes:** tteokbokki, kimchi jjigae, bibimbap, japchae, bulgogi, Korean fried chicken, hotteok. Replace these with whatever appears most in her actual reels.

## 9. Video delivery decision

**Decision: self-host her video files.**

Why: Instagram embeds do not expose playback time, so a tray that updates as the video plays is not possible, and embeds also limit autoplay and swipe behavior. Self-hosting gives a smooth feed and timestamp-tagged products.

**Steps**

1. Confirm in writing, ideally via Extriver, that her permission covers downloading, rehosting, cropping, thumbnails, and use in a commercial affiliate site.
2. Get the original files from her, or download the approved clips if she confirms that is allowed.
3. Compress to short MP4 (H.264) with a poster image. Store them in Supabase Storage or another object store and serve through a CDN.
4. Store a link to the original Instagram post for attribution on every reel.

**Fallback:** if rehosting is not confirmed, use official Instagram embeds in a card-based Reels browser. The Shop this reel tray stays, but static for the whole video, with no timestamps. The product design must work both ways, so the data model includes a video\_source field (self\_hosted or instagram\_embed).

## 10. Monetization and business model

### 10.1 Revenue streams

1. **Affiliate commissions** on ingredients, snacks, cookware, and tableware (primary at launch).
2. **Brand partnerships:** Korean food brands entering global markets sponsor recipes, collections, or placements. Click data from NURI is the selling point. Sponsored content must be disclosed.
3. **Premium tier (later):** meal plans, saved lists, and the recipe assistant.
4. **Ingredient kits (later):** recipe bundles through a fulfilment partner.
5. **More creators:** each added creator brings an audience at low marginal engineering cost.

### 10.2 Illustrative funnel (all numbers are assumptions)

| Step | Assumption | Result |
| --- | --- | --- |
| Monthly views on LOVE SOO content | 300K |  |
| Reach NURI | 1.5% | 4,500 visits |
| Click an affiliate link | 25% | about 1,100 clicks |
| Purchase | 4% | about 45 orders |
| Average order x commission | $30 x 6% | about $80 per month |

At one creator's current reach, affiliate revenue alone is small, and the pitch should say so. Show three scenarios (conservative, base, optimistic) and the levers that move them:

- Traffic: promotion in her reels, search pages for recipes, more creators.
- Order value: bundles, kits, and cookware.
- Commission: brand deals and negotiated rates.
- Sponsorships as a separate line that does not depend on purchases.

To do before quoting any real figure: verify actual commission rates and terms for each affiliate programme and each country, and confirm the exact definition of contracted net revenue for the 20% share.

### 10.3 Customer acquisition

- Creator promotion (the core channel).
- Recipe SEO pages (Tin Computer's growth agent can support this).
- Shareable shopping lists.

### 10.4 Competitive landscape (to complete)

Compare NURI with Korean retail and global shopping sites, recipe sites and creators, and generic affiliate blogs. Our difference: a creator-owned video to recipe to product graph with click attribution and country-aware shopping. Verify each competitor's current features before publishing the table.

## 11. Technology

| Layer | Choice |
| --- | --- |
| Frontend | React, Vite, TypeScript, Tailwind CSS, shadcn/ui |
| i18n | next-intl |
| Backend and DB | Supabase (PostgreSQL, Storage, optional Auth) |
| Video | Self-hosted MP4 with poster images, CDN delivery, cloudinary |
| Hosting | Render (web service, plus Render Workflows for background jobs) |
| CI/CD | GitHub and GitHub Actions |
| Analytics | First-party click log and simple dashboard |

### Data model (simplified)

| Entity | Key fields |
| --- | --- |
| creators | id, name, handle, links |
| videos | id, creator\_id, title, caption\_en, caption\_ko, video\_source, video\_url, poster\_url, original\_url, category |
| video\_product\_tags | video\_id, product\_id, start\_seconds, end\_seconds |
| dishes | id, name\_en, name\_ko, context\_en, context\_ko, image\_url |
| recipes | id, dish\_id, servings, time, difficulty, ingredients, steps, dietary\_notes (verified only) |
| products | id, name, description, category, image\_url, status |
| product\_offers | id, product\_id, retailer, country\_codes, affiliate\_url, last\_checked\_at, available |
| ingredient\_products | ingredient, product\_id, substitution\_note |
| collections | id, title, description, items |
| click\_events | id, product\_id, offer\_id, video\_id, country, created\_at |
| saved\_items (stretch) | user\_id, item\_type, item\_id |

### Click tracking and country routing

- All buy buttons go to /go/\[offer\]?src=\[video or recipe\]. The route logs a click event, picks the right offer for the user's country, and redirects.
- Country detection via request headers or IP lookup, with a manual country selector. Do not store personal data beyond country and timestamp.

## 12. Render and DevOps (targets the +10 bonus)

### 12.1 Render track requirements (from the hackathon page)

- Use Render Workflows in the project. Without it, the project is not eligible for Render prizes.
- Deploy on Render and submit the live URL.
- Submit a GitHub repo and a demo video that shows where and how Render is used.
- Post the final project on social media and tag Render.
- Keep the credit claim link private.

Verify what Render Workflows supports today in Render's docs before designing around it.

### 12.2 Workflows jobs (candidates)

- Nightly affiliate link and availability checker that updates product\_offers.
- Click aggregation into daily dashboard tables.
- Content pipeline for translation drafts or video processing.

### 12.3 Reliability checklist

| Area | Plan |
| --- | --- |
| Scaling | Static or cached rendering for content pages, with autoscaling or a larger instance for traffic spikes from creator promotion |
| CI/CD | GitHub Actions: lint, tests, build, auto-deploy to Render |
| Monitoring | /health endpoint, uptime monitor, structured logs, error alerts |
| Resilience | Load test (for example k6), rate limiting on /go and the API, CDN for video, a rollback plan |
| Maintenance | Backups, dependency and security updates, an on-call owner, a short operations section in the tech doc |

## 13. MVP scope

**Must have**

- Responsive app with NURI branding and the English/Korean switcher.
- Home, Reels, Recipes, Shop, and My Space.
- Self-hosted reel feed with timestamped product tray (or embed fallback).
- Recipe pages with servings scaler.
- Shopping list builder with country-aware links.
- /go click tracking and a basic creator dashboard.
- Affiliate disclosures.
- Deployed on Render with a public demo URL, GitHub repo, and CI.

**Should have**

- Creator tagging tool (protected admin).
- Render Workflows jobs (needed for Render prizes).
- Health checks, caching, load test, and a documented rollback plan.
- Search and basic filters.

**Stretch**

- Supabase Auth with cloud-synced saves.
- Ask NURI assistant.
- Substitution engine beyond manual notes.

**Out of scope**

- Checkout, payments, inventory, and seller onboarding.
- User-generated uploads and social features.
- Complex recommendation algorithms.
- Beauty and fashion catalogues without real creator content (shown only as roadmap).

## 14. Brand and design

Keep the v1 identity: premium Korean editorial feel, generous whitespace, strong food photography and video, and a type-led wordmark.

| Color | Hex | Use |
| --- | --- | --- |
| Ivory | #F3EFE8 | Background |
| Charcoal | #292823 | Text |
| Clay | #B47B64 | Accents |
| Sand | #D8CFC1 | Surfaces and borders |
| Cream | #FAF9F6 | Cards |

Fonts: Cormorant Garamond (wordmark and display), DM Sans (UI), Pretendard or Noto Sans KR (Korean UI), Noto Serif KR (Korean editorial). The reel feed should be immersive and dark-friendly so videos stand out.

UX priorities: understand NURI in seconds, one-tap move from reel to recipe to list, transparent shopping links, effortless language switching, and fast on mobile networks.

## 15. Judging alignment

| Criterion | Weight | How v2 scores |
| --- | --: | --- |
| Business Model Viability | 30% | Funnel model with scenarios, sponsorship and kit levers, creator revenue dashboard, clear 20% share explanation |
| Audience-Product Fit | 30% | Food-first matches her real content. Research page uses her comments and follower data. Country-aware shopping fits a global audience |
| Originality | 20% | Timestamp-tagged shoppable reels, recipe to shopping list, creator-owned tagging and analytics |
| Platform and Market Trends | 20% | Short-form video, shoppable content, creator commerce, food-led K-culture. Add sourced data points |
| DevOps bonus | +10 | CI/CD, monitoring, caching, load test, Render Workflows jobs, operations plan |

Judge questions to answer in the pitch: who pays, why her followers specifically, what makes it different, and how it grows.

## 16. Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Rehosting scope unclear | Get written confirmation. Keep the embed fallback |
| Weak numbers at one creator's scale | Show scenarios, sponsorship and creator-expansion levers. Be upfront |
| Affiliate programmes vary by country | Verify programmes early. Use country-aware routing and a fallback retailer |
| Dietary or allergen errors | Manually verify. Label unverified items. No guessing |
| Retailer images are copyrighted | Use affiliate-provided assets or neutral images |
| Translation quality | Native review of flagship content. Translate only what ships |
| NURI name conflicts | NURI is also the name of Korea's space rocket. Check trademark, domain (including .xyz), and social handles |
| Creator dependency | Schema and tagging tool support additional creators |
| Overbuilding | Protect the flagship journey first. Treat everything else as tiers |

## 17. Roadmap (priority order)

1. **Foundation:** confirm rights in writing, collect audience data, pick the first 12 reels and 7 recipes, scaffold Next.js, set tokens, deploy a skeleton to Render with CI and /health.
2. **Flagship journey:** Reels feed, tray, recipe page, shopping list, /go tracking.
3. **Breadth:** Home, Shop, My Space, bilingual UI, dashboard, tagging tool.
4. **Reliability:** Render Workflows job, caching, rate limits, load test, monitoring.
5. **Evidence and polish:** audience research page, business model doc, competitor table, tech doc, accessibility and empty and error states.
6. **Submission:** demo video under 3 minutes (public, English), social post tagging Render, repo, pitch deck, final checklist.

## 18. Submission checklist

- Working prototype with a live Render URL.
- GitHub repo with run instructions, public with an open-source license or shared with the Extriver team.
- Creator selected: LOVE SOO.
- Audience research (1 to 2 pages).
- Business model (1 to 2 pages).
- Technical documentation, including the DevOps and operations section.
- Pitch deck.
- Demo video under 3 minutes showing the real user flow and where Render is used.
- Render track: live URL and a note on how Render Workflows is used.
- Social post tagging Render.
- Confirmation that the team is registered and perks are claimed.
- Statement of what was built during the hackathon, if any work started before Nov 5.

## 19. Open questions

1. Written confirmation of rehosting scope. Do we have the original video files or only links?
2. Which of her reels are the best 12 to feature, and which dishes appear most?
3. What follower geography and demographics can Extriver share?
4. Which affiliate programmes ship to our key countries, and at what rates?
5. Will LOVE SOO confirm any products as her picks?
6. Which tagline do we use?
7. What exactly does contracted net revenue include for the 20% share?
8. What does Render Workflows support today, and which job do we build first?
