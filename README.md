# 🌸 Nuri: Curated Korean Beauty, Fashion & Culture Storefront

<div align="center">

[![GitHub Stars](https://img.shields.io/github/stars/FrostByte-49/Nuri?style=flat-square&color=yellow)](https://github.com/FrostByte-49/Nuri/stargazers)
[![License](https://img.shields.io/github/license/FrostByte-49/Nuri?style=flat-square&color=blue)](https://github.com/FrostByte-49/Nuri/blob/main/LICENSE)
[![Language](https://img.shields.io/badge/Language-TypeScript-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Frontend](https://img.shields.io/badge/Frontend-React%20%7C%20Vite-61dafb?style=flat-square&logo=react)](https://reactjs.org/)
[![Backend](https://img.shields.io/badge/Backend-Node.js%20%7C%20Prisma-339933?style=flat-square&logo=nodedotjs)](https://nodejs.org/)
[![AI Integration](https://img.shields.io/badge/AI-K--Beauty%20Advisor-ff69b4?style=flat-square)](https://github.com/FrostByte-49/Nuri)
[![Last Commit](https://img.shields.io/github/last-commit/FrostByte-49/Nuri?style=flat-square)](https://github.com/FrostByte-49/Nuri/commits/main)
[![Issues](https://img.shields.io/github/issues/FrostByte-49/Nuri?style=flat-square)](https://github.com/FrostByte-49/Nuri/issues)
[![Pull Requests](https://img.shields.io/github/issues-pr/FrostByte-49/Nuri?style=flat-square)](https://github.com/FrostByte-49/Nuri/pulls)

</div>

Nuri is an all-in-one digital marketplace and cultural discovery hub dedicated to bringing curated Korean beauty, fashion, culinary recipes, and lifestyle culture directly to global enthusiasts. International shoppers often struggle to navigate fragmented Korean retail channels, translate region-specific beauty routines, or verify authentic apparel trends due to language barriers and scattered information across disparate platforms. Nuri solves this challenge by centralizing high-grade K-Beauty skincare consultations, trendsetting K-Fashion virtual try-ons, interactive culinary recipe guides, and lifestyle travel recommendations into a unified, immersive eCommerce experience designed for global accessibility.

Technically, Nuri is built as a full-stack TypeScript ecosystem leveraging React and Vite on the frontend alongside an Express engine powered by Prisma ORM and Supabase on the backend. The platform integrates interactive 3D WebGL hanging product rails, AI-driven skincare and style recommendation algorithms through dedicated advisory panels, and an automated background aggregation pipeline for real-time trend ingestion from Korean digital magazines. By combining high-performance client rendering, real-time localized currency conversions, dynamic reel video feeds, and intelligent product recommendations, Nuri establishes a modern blueprint for content-driven cultural commerce.

<br>

## Table of Contents

- [Description](#-description)
- [Features](#-features)
- [Preview](#-preview)
- [Tech Stack](#-tech-stack)
- [System Architecture](#-system-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Usage](#-usage)
- [API Reference](#api-reference)
- [Customization](#-customization)
- [Future Enhancements](#-future-enhancements)
- [Contributing](#-contributing)
- [License](#-license)
- [Author](#-author)

<br>

## Features

- **AI-Powered K-Beauty Skincare Advisor**: Interactive consultation panel providing tailored multi-step skincare routines and product recommendations based on individual skin types, environmental conditions, and Korean dermatological principles.
- **Interactive K-Fashion Virtual Try-On**: Virtual styling room enabling users to preview garment combinations, mix-and-match silhouettes, and explore regional Korean street fashion trends.
- **3D Hanging Rail Product Experience**: WebGL-powered 3D interactive garment hanging rail component for a high-end visual product exploration on the store landing page.
- **Automated Magazine Aggregator Service**: Cron-backed background ingestion engine that periodically scrapes, normalizes, and aggregates trending K-Style and K-Beauty editorial content.
- **K-Food Recipe & Ingredient Integration**: Detailed step-by-step Korean culinary guides linked directly to store ingredients for seamless one-click shopping.
- **K-Culture Travel & Location Directory**: Rich destination guide highlighting authentic Korean beauty clinics, fashion boutiques, cafes, and cultural hotspots.
- **Short-Form Video Reels Feed**: Dynamic vertical media stream displaying viral K-Beauty tutorials, outfit transformations, and lifestyle content.
- **Localized Multi-Currency Engine**: Real-time currency conversion library transforming native KRW pricing into major global fiat currencies for international checkout transparency.
- **User Space & Personalized Dashboard**: Comprehensive user profile center for tracking orders, saved routine steps, favorite articles, and customized skin profile parameters.
- **Administrative Content Console**: Dedicated admin dashboard interface for managing store inventory, overseeing editorial articles, triggering background jobs, and reviewing platform metrics.

<br>

## Preview

| **Landing & 3D Interactive Rail** | **AI K-Beauty Skincare Advisor** |
| :---: | :---: |
| ![Landing Page Preview](https://res.cloudinary.com/dhn92qb61/image/upload/v1796836260/Screenshot_2026-12-06_112421_hxabrx.png) | ![AI Advisor Preview](https://res.cloudinary.com/dhn92qb61/image/upload/v1796836260/Screenshot_2026-12-06_112551_cznmfn.png) |

<br>

| **Video Reels Feed** | **Magazine Page** |
| :---: | :---: |
| ![Video Reels Preview](https://res.cloudinary.com/dhn92qb61/image/upload/v1796836260/Screenshot_2026-12-09_224039_cox4bw.png) | ![Magazine Preview](https://res.cloudinary.com/dhn92qb61/image/upload/v1796836261/Screenshot_2026-12-09_223958_wwqfae.png) |

<br>

## Tech Stack

| Technology | Purpose |
| :--- | :--- |
| **TypeScript** | Primary programming language ensuring strict end-to-end type safety across client and server. |
| **React 18** | Frontend user interface library for building responsive component trees. |
| **Vite** | Next-generation frontend tooling and fast module bundler. |
| **Node.js / Express** | High-performance asynchronous backend server framework handling RESTful API routes. |
| **Prisma ORM** | Next-generation database toolkit for type-safe database queries and migrations. |
| **Supabase** | Backend-as-a-Service integration for user authentication and file storage management. |
| **Three.js / WebGL** | Rendering engine for the interactive 3D hanging rail and garment presentation. |
| **Tailwind CSS** | Utility-first CSS framework powering the responsive luxury Korean aesthetic. |
| **Node-Cron** | Task scheduler powering background execution of daily magazine content aggregation. |

<br>

## System Architecture

The following Mermaid diagram outlines the operational workflow, component interaction, and data propagation between the client interface, API routes, data persistence layer, and background aggregation jobs:

```mermaid
graph TD
    subgraph Client Application React Vite
        UI[User Interface Layer]
        Shop[Shop and Product Catalog]
        Advisor[K-Beauty AI Advisor]
        TryOn[3D K-Fashion Try-On Rail]
        Reels[Shoppable Reels Feed]
        State[React App Context Engine]
    end

    subgraph Authentication and Cloud Supabase
        Auth[Supabase Auth Service]
        CDN[Supabase Media Bucket Storage]
    end

    subgraph Backend Server Node Express Prisma
        Router[Express REST Routes Controller]
        Worker[Daily Aggregator Cron Job]
        PrismaClient[Prisma Database Client]
    end

    subgraph Database Layer PostgreSQL
        DB[PostgreSQL Relational DB]
    end

    UI --> State
    Shop --> Router
    Advisor --> Router
    TryOn --> CDN
    Reels --> CDN
    State --> Auth
    Router --> PrismaClient
    Worker --> PrismaClient
    PrismaClient --> DB
```

<br>

## Project Structure

```bash
Nuri/
├── 📁.github/                                       # GitHub automation workflows and CI configuration
│   └── 📁workflows/                                 # Actions workflow definitions
│       └── ci.yml                                   # Continuous Integration pipeline script
│
├── 📁Nuri_/                                         # Primary application source root
│   ├── 📁backend/                                   # Express server application backend
│   │   ├── 📁prisma/                                # Database schemas and migration seeds
│   │   │   ├── schema.prisma                        # Prisma ORM data models definition
│   │   │   └── seed.ts                              # Database seed script for initial catalog data
│   │   │
│   │   ├── 📁src/                                   # Backend source code modules
│   │   │   ├── 📁data/                              # Static data files and datasets
│   │   │   │   └── travelData.ts                    # Curated travel destination items dataset
│   │   │   │
│   │   │   ├── 📁jobs/                              # Scheduled background workers
│   │   │   │   └── dailyAggregate.ts                # Cron worker for daily magazine data fetch
│   │   │   │
│   │   │   ├── 📁services/                          # Core business logic processing services
│   │   │   │   └── magazineAggregator.ts            # External news content scraper/aggregator
│   │   │   │
│   │   │   └── index.ts                             # Backend entry point and Express routing setup
│   │   │
│   │   ├── .env.example                             # Backend environment configuration template
│   │   ├── package.json                             # Backend dependencies and execution scripts
│   │   └── tsconfig.json                            # Backend TypeScript compiler settings
│   │
│   ├── 📁docs/                                      # Project documentation and specifications
│   │   ├── Hackathon.md                             # Event presentation brief and project pitch
│   │   ├── Nuri_Business_Model.md                   # Monetization strategy and market breakdown
│   │   ├── Nuri_Judge_Walkthrough.md                # Demonstration guide for hackathon reviewers
│   │   └── Nuri_Technical_Documentation.md          # Comprehensive architecture deep-dive
│   │
│   └── 📁frontend/                                  # React single-page application frontend
│       ├── 📁public/                                # Public web server static assets
│       │   ├── 📁assets/                            # App branding icons, favicons, and graphics
│       │   ├── robots.txt                           # Web crawler rules definition
│       │   └── sitemap.xml                          # Search engine site index mapping
│       │
│       ├── 📁src/                                   # Frontend source code modules
│       │   ├── 📁components/                        # Reusable modular UI components
│       │   │   ├── KBeautyAdvisorPanel.tsx          # AI Skincare consultation chat interface
│       │   │   ├── KFashionTryOnPanel.tsx           # Virtual apparel preview interactive tool
│       │   │   ├── Layout.tsx                       # Global page layout container template
│       │   │   └── RoutineChatWidget.tsx            # Floating beauty routine assist drawer
│       │   │
│       │   ├── 📁context/                           # Global state management contexts
│       │   │   └── AppContext.tsx                   # Central React Context state provider
│       │   │
│       │   ├── 📁landing/                           # Landing page interactive sections
│       │   │   ├── HangingRail3D.tsx                # WebGL 3D garment rail display component
│       │   │   ├── LandingFooter.tsx                # Storefront footer template component
│       │   │   ├── LandingPage.tsx                  # Showcase landing page layout component
│       │   │   ├── ProductModal.tsx                 # Detailed quick-view product preview modal
│       │   │   ├── ScrollSections.tsx               # Parallax visual narrative scroll wrapper
│       │   │   ├── landing.css                      # Custom CSS for landing visual FX
│       │   │   └── landingData.ts                   # Landing page featured product data
│       │   │
│       │   ├── 📁lib/                               # Utility helpers and third-party bindings
│       │   │   ├── api.ts                           # REST API client request wrapper module
│       │   │   ├── currency.ts                      # Multi-currency calculation helper module
│       │   │   └── supabase.ts                      # Supabase auth and storage client connection
│       │   │
│       │   ├── 📁pages/                             # Application page routes
│       │   │   ├── AdminPage.tsx                    # Management dashboard and control panel view
│       │   │   ├── AuthPage.tsx                     # Authentication sign-in/sign-up page
│       │   │   ├── MagazinePage.tsx                 # K-Beauty and fashion digital publication feed
│       │   │   ├── MySpacePage.tsx                  # User profile and saved collections hub
│       │   │   ├── RecipesPage.tsx                  # Interactive Korean recipe catalog page
│       │   │   ├── ReelsPage.tsx                    # Vertical short-form video streaming page
│       │   │   ├── ShopPage.tsx                     # E-commerce product shop catalog view
│       │   │   └── TravelPage.tsx                   # South Korea travel destination explorer
│       │   │
│       │   ├── App.tsx                              # Main React router container view
│       │   ├── index.css                            # Global stylesheet and Tailwind directives
│       │   ├── main.tsx                             # Application DOM mounting point
│       │   └── vite-env.d.ts                        # TypeScript declaration file for Vite environment
│       │
│       ├── .env.example                             # Frontend environment configuration template
│       ├── index.html                               # Root HTML template document
│       ├── package.json                             # Frontend dependencies and execution scripts
│       ├── tsconfig.json                            # Frontend TypeScript compiler settings
│       ├── vercel.json                              # Vercel deployment routing configuration
│       └── vite.config.ts                           # Vite configuration options
│
├── .gitattributes                                   # Git repository attribute configuration
├── .gitignore                                       # Files excluded from git source control
├── LICENSE                                          # Project open-source license text
└── README.md                                        # Master repository documentation file
```

<br>

## Getting Started

Follow the step-by-step instructions below to set up your local development environment for both the Node.js backend engine and the React frontend client.

### Step 1: Environment Variables Configuration

Create `.env` files in both backend and frontend root directories based on their provided `.env.example` templates.

1) **Backend Setup (`Nuri_/backend/.env`)**:
```bash
PORT=5000
DATABASE_URL="postgresql://user:password@localhost:5432/nuri_db?schema=public"
SUPABASE_URL="https://your-supabase-project.supabase.co"
SUPABASE_ANON_KEY="your-supabase-anon-key"
```

2) **Frontend Setup (`Nuri_/frontend/.env`)**:
```bash
VITE_API_BASE_URL="http://localhost:5000/api"
VITE_SUPABASE_URL="https://your-supabase-project.supabase.co"
VITE_SUPABASE_ANON_KEY="your-supabase-anon-key"
```

#

### Step 2: Backend Setup & Database Migration

Navigate into the backend directory, install server dependencies, trigger Prisma database migrations, and populate the database with seed data.

```bash
# Navigate to the backend directory
cd Nuri_/backend

# Install node dependencies
npm install

# Run database schema migrations
npx prisma migrate dev --name init

# Seed the database with catalog products, recipes, and magazine articles
npx prisma db seed

# Start the backend server in development mode
npm run dev
```

#

### Step 3: Frontend Client Setup

Open a separate terminal window, navigate into the frontend directory, install client dependencies, and start the Vite local development server.

```bash
# Navigate to the frontend directory
cd Nuri_/frontend

# Install frontend dependencies
npm install

# Launch the Vite development server
npm run dev
```

#

### Step 4: Access Application

Once both processes are running, access the local storefront application:
- Frontend Client: `http://localhost:5173`
- Backend API Engine: `http://localhost:5000/api`

<br>

## Usage

### 1) Consulting the AI K-Beauty Skincare Advisor

Users can interact with the personalized skincare assistant to generate tailored daily Korean multi-step routines (Double Cleansing, Toner, Essence, Serum, Moisturizer, SPF) based on personal skin metrics.

```bash
# Example client API call requesting a personalized skincare recommendation routine
curl -X POST http://localhost:5000/api/advisor/routine \
  -H "Content-Type: application/json" \
  -d '{
    "skinType": "combination",
    "concerns": ["hyperpigmentation", "dehydration"],
    "sensitivities": ["fragrance"],
    "budgetTier": "mid-range"
  }'
```

#

### 2) Executing Content Aggregation Job Manually

Administrators can manually trigger the background aggregator service to crawl and compile real-time editorial articles from curated Korean lifestyle outlets.

```bash
# Trigger content aggregator via cURL request
curl -X POST http://localhost:5000/api/admin/aggregate \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json"
```

#

### 3) Converting Currency in Product Components

Frontend modules utilize the local currency engine helper to render dynamic pricing based on user selection:

```typescript
import { convertCurrency, formatCurrency } from './lib/currency';

// Convert native KRW base price to target currency (e.g. USD, EUR, JPY)
const krwPrice = 45000;
const formattedPrice = formatCurrency(krwPrice, 'USD', 0.00075);
console.log(formattedPrice); // Outputs: "$33.75"
```

<br>

## API Reference

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/products` | Retrieve curated catalog of K-Beauty & K-Fashion items | No |
| **GET** | `/api/products/:id` | Fetch granular product details and related routine recommendations | No |
| **POST** | `/api/advisor/routine` | Generate AI-backed skincare routine based on user profile | No |
| **GET** | `/api/magazine` | Fetch aggregated Korean editorial articles and trends | No |
| **GET** | `/api/recipes` | Fetch Korean food recipes linked to purchasing ingredients | No |
| **GET** | `/api/travel` | Retrieve South Korean curated travel destination guides | No |
| **POST** | `/api/admin/aggregate` | Trigger immediate execution of content aggregation job | Yes |

#

### 1) GET /api/products

Description: Fetches a list of curated items available in the Nuri storefront with optional category filtering.

**Request Parameters**:
```json
// Query Parameters: ?category=skincare&limit=10&page=1
```

**Response**:
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": "prod_beauty_01",
      "name": "Glow Deep Rice & Alpha-Arbutin Serum",
      "brand": "Beauty of Joseon",
      "category": "skincare",
      "priceKRW": 19000,
      "rating": 4.9,
      "inStock": true,
      "imageUrl": "https://images.nuri.store/products/rice-serum.png",
      "description": "Lightweight brightening serum enriched with Hanbang botanical ingredients."
    }
  ]
}
```

#

### 2) POST /api/advisor/routine

Description: Processes user skin characteristics and returns an ordered Korean skincare regimen with matching products.

**Request Body**:
```json
{
  "skinType": "dry",
  "concerns": ["redness", "barrier repair"],
  "preferredStepCount": 5
}
```

**Response**:
```json
{
  "success": true,
  "recommendations": {
    "routineName": "Barrier-Restoring Deep Hydration Regimen",
    "steps": [
      {
        "stepNumber": 1,
        "category": "Oil Cleanser",
        "recommendedProductId": "prod_beauty_01",
        "usageNotes": "Massage gently onto dry skin for 60 seconds before emulsifying with water."
      }
    ]
  }
}
```

#

### 3) POST /api/admin/aggregate

Description: Initiates background scraping and data normalization for external magazine feeds.

**Request Headers**:
```http
Authorization: Bearer admin_jwt_token_here
Content-Type: application/json
```

**Response**:
```json
{
  "success": true,
  "jobId": "job_agg_9921",
  "status": "started",
  "message": "Magazine aggregate job executed successfully."
}
```

#

<br>

## Customization

- **Swap AI Recommendation Provider**: Configure alternative model providers or fine-tuned custom prompts by modifying the advisor service settings inside `Nuri_/frontend/src/components/KBeautyAdvisorPanel.tsx`.
- **Customize Garment Models in 3D Rail**: Add or swap 3D asset meshes (`.gltf` / `.glb`) rendered within `Nuri_/frontend/src/landing/HangingRail3D.tsx`.
- **Add Custom Exchange Rates**: Extend foreign exchange conversion pairs and currency symbols by updating the dictionary map in `Nuri_/frontend/src/lib/currency.ts`.
- **Extend Aggregator Source Outlets**: Introduce new scrapers or RSS feed parsing rules for Korean cultural blogs in `Nuri_/backend/src/services/magazineAggregator.ts`.
- **Modify Database Provider**: Easily transition Prisma ORM configuration from PostgreSQL to MySQL or SQLite by adjusting provider settings in `Nuri_/backend/prisma/schema.prisma`.

<br>

## Future Enhancements

- **AR Skin Diagnostic Scanner**: Integrate real-time facial analysis via camera feed to automatically identify skin metrics before rendering consultations.
- **Cross-Border Order Tracking Integration**: Add direct integration with Korean shipping carriers (e.g., Korea Post EMS, DHL Express) for real-time order tracking.
- **Live Social Shopping Streams**: Implement real-time interactive livestream broadcasts allowing creators to demonstrate K-Beauty products with instant checkout overlays.
- **Multilingual Localization Support**: Expand translation capabilities across Japanese, Simplified Chinese, Spanish, and French interfaces.
- **Interactive Outfit Builder with AI Sizing**: Advance the fashion try-on panel to render true-to-scale fit assessments using personalized user measurement inputs.
- **Native iOS & Android Mobile Apps**: Port the React client application to React Native for native iOS and Android experiences.

<br>

## Contributing

We welcome contributions from developers, designers, and Korean culture enthusiasts worldwide. Please read our guidelines below to set up your contribution workflow.

### How To Contribute

1. Fork the Nuri repository on GitHub.

#

2. Clone your forked repository locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/Nuri.git
   cd Nuri
   ```

#

3. Create a descriptive feature branch:
   ```bash
   git checkout -b feature/add-k-beauty-ingredient-analyzer
   ```

#

4. Implement your changes, ensuring code matches repository formatting and TypeScript standards:
   ```bash
   npm run lint
   ```

#

5. Commit your changes with standard conventional commit messages:
   ```bash
   git commit -m "feat: add ingredient analyzer step to skincare advisor panel"
   ```

#

6. Push your branch to GitHub and open a Pull Request against `main`.
   ```bash
   git push origin feature/add-k-beauty-ingredient-analyzer
   ```

#

### Areas For Contribution

- **Data Content Expansion**: Adding high-quality Korean recipes, skincare ingredients, or travel guides.
- **3D Visualization Features**: Optimizing WebGL frame rates and shader interactions for `HangingRail3D.tsx`.
- **Automated Testing Suite**: Adding end-to-end Cypress tests or component unit tests via Vitest.
- **Localization**: Translating editorial content and shop UI strings into global languages.

<br>

## License

This project is licensed under the MIT License. See the [LICENSE](https://github.com/FrostByte-49/Nuri/blob/main/LICENSE) file for details.

<br>

## Author

**FrostByte-49**<br>

[![GitHub](https://img.shields.io/badge/GitHub-1e1e2f?style=for-the-badge&logo=github&logoColor=white)](https://github.com/FrostByte-49) &nbsp;
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/pranav-kh/) &nbsp;
[![Website](https://img.shields.io/badge/Portfolio-FF69B4?style=for-the-badge&logo=firefox&logoColor=white)](https://pranavkh.vercel.app/)

<br>

## 🌟 Support The Project

If you find Nuri useful or inspiring, please give this repository a star on GitHub and share it with fellow developers and Korean culture enthusiasts!

<br>

<!-- Minimal Documentation Badge -->
<p align="right">
  <a href="https://trywharf.vercel.app/" target="_blank">
    <img src="https://res.cloudinary.com/dhn92qb61/image/upload/v1782741355/wharf_badge__qguiv.png" alt="Documented By Wharf" width="200" height="auto" />
  </a>
</p>
