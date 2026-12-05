# NURI (누리) - Judge Walkthrough Guide

<br>

## Step 1 - Landing Page (`/`)
1. Open **`https://trynuri.vercel.app`**.
2. **Test Bilingual Persistence:** Click **`한국어`** in the top-right header to switch the entire landing page (Hero, 3D Hanging Rail, Scroll Sections, and Footer) into Korean. Click **`EN`** to switch back, or leave it in Korean—your selection persists into Auth and the Storefront.
3. **Explore the 3D Rail & Scroll Showcase:**
   - Scroll down through the interactive **3D Hanging Rail** (`#rail`), **Try-On**, **Tiles**, **Lookbook**, **Zoom**, and **Strip** sections.
   - Click any garment on the 3D rail (or click **View details**) to open the animated product quick-view modal.
4. Click **`Get Started →`** (or **`Enter Storefront →`** if already signed in) in the header or hero to proceed to Authentication.

<br>

## Step 2 - Authentication & Judge Demo Sign In (`/auth`)
1. On `/auth`, notice the **`한국어` / `EN`** toggle in the top-right header also reflects your language choice from the landing page.
2. Click **`Judge Demo Sign In`** (`심사위원 데모 로그인`) below the main form for instant one-click access (no email verification needed). *(Alternatively, you can test **Continue with Google** or email sign-up.)*
3. You will be redirected directly into the Storefront (`/shop`).

<br>

## Step 3 - Storefront & Product Discovery (`/shop`)
1. **Header Controls:**
   - Use the **Country Selector** (`IN`, `US`, `GB`, `CA`, `KR`) in the header to switch regional retailer availability and localized currency pricing.
   - Use the **Search Bar** (`Ctrl/Cmd + K`) to filter products by English or Korean name.
2. **All Products & Other Categories:**
   - Start on **All Products** (`전체 상품`) in the left category sidebar to browse the full catalog.
   - Switch between **Grid / List** views, sort by **Featured / Price / Name**, click the **Bookmark** icon to save any item, or click a product card to view details and open a verified retailer offer via `/go/:offerId` (which logs a tracked `ClickEvent`).
   - Browse any remaining categories (e.g., Lifestyle, Snacks, Ingredients, etc.) using the left panel.

<br>

## Step 4 - K-Beauty & AI Skin Advisor (`/shop` → `K-Beauty`)
1. In the left category sidebar, click **`K-Beauty`** (`K-뷰티`).
2. The **K-Beauty AI Skin Advisor** panel appears on the right side of the page:
   - Select your **Skin Type** (e.g., Combination, Dry, Oily, Sensitive) and **Concerns** (e.g., Hydration, Brightening, Barrier Repair).
   - Optionally upload a face photo for Gemini Vision analysis, then click **Analyze**.
   - Review the generated **routine steps** and **highlighted product recommendations** synced directly to the K-Beauty catalog.
3. **Routine Chat Widget:** Open the floating **Routine Chat** button in the bottom-right corner to ask follow-up skincare questions in context.

<br>

## Step 5 - K-Fashion & AI Virtual Try-On (`/shop` → `K-Fashion`)
1. In the left category sidebar, click **`K-Fashion`** (`K-패션`).
2. The **K-Fashion Virtual Try-On** panel opens on the right.
3. Click any **K-Fashion garment card** in the catalog to load it into the try-on panel.
4. Keep the default model photo or upload your own photo, then click **Try On**:
   - Generates a virtual try-on preview (or AI Fit & Styling Match fallback).
   - Submitting the exact same model + garment twice returns the result immediately from the backend **SHA-256 input cache**.

<br>

## Step 6 - Shoppable Reels & YouTube Shorts (`/reels`)
1. Click **`Reels`** (`릴스`) in the primary header.
2. Filter by **All**, **Skincare** (Cloudinary `.mp4` K-beauty clips), or **Street Food / Comfort Food / Snacks** (LOVE SOO's embedded **YouTube Shorts**).
3. Use the **"Shop this reel"** tray at the bottom of each reel to switch tagged products and click straight through to regional retailer offers, or click the **Bookmark** icon to save the reel.

<br>

## Step 7 - NURI Magazine (`/magazine`)
1. Click **`Magazine`** (`매거진`) in the primary header.
2. Filter articles by category (**K-Pop**, **Culture**, etc.) to read curated Korean lifestyle, Seongsu-dong pop-up, and idol trend dispatches.

<br>

## Step 8 - Profile & Saved Items (`/myspace`)
1. Click **`Profile`** (`프로필`) in the primary header.
2. View your **Saved Products** (filterable by category), **Saved Reels**, and **Skin Analysis History** persisted across sessions.
3. *(Optional for Admin/Creator accounts)*: The **Admin** (`/creator`) tab displays real-time `ClickEvent` totals, estimated affiliate earnings, top countries, top products, and top reels.
