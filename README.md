# NURI (누리) - Curated Korean Beauty, Fashion &amp; Culture Store

<div align="center">

[![GitHub Stars](https://img.shields.io/github/stars/FrostByte-49/Nuri?style=flat-square&color=yellow)](https://github.com/FrostByte-49/Nuri/stargazers)
[![License](https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square)](https://github.com/FrostByte-49/Nuri/blob/main/LICENSE)
[![Language](https://img.shields.io/badge/language-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Frontend](https://img.shields.io/badge/Frontend-React%20%7C%20Vite-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org/)
[![Backend](https://img.shields.io/badge/Backend-Node.js%20%7C%20Prisma-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![AI Engine](https://img.shields.io/badge/AI-Advisor%20%26%203D%20Try--On-FF69B4?style=flat-square)](https://github.com/FrostByte-49/Nuri)
[![Last Commit](https://img.shields.io/github/last-commit/FrostByte-49/Nuri?style=flat-square)](https://github.com/FrostByte-49/Nuri/commits/main)
[![Issues](https://img.shields.io/github/issues/FrostByte-49/Nuri?style=flat-square)](https://github.com/FrostByte-49/Nuri/issues)
[![Pull Requests](https://img.shields.io/github/issues-pr/FrostByte-49/Nuri?style=flat-square)](https://github.com/FrostByte-49/Nuri/pulls)

</div>

Nuri is a state-of-the-art interactive e-commerce and lifestyle platform specifically engineered to bridge the gap between global consumers and modern Korean beauty and fashion trends. Traditional online shopping experiences for K-Beauty skin regimes and K-Fashion apparel lack contextual customization, leading to low conversion rates, high return percentages, and user confusion surrounding complex multi-step skincare routines. Nuri addresses this friction by providing a unified digital ecosystem where artificial intelligence assists shoppers in real-time with diagnostic skin assessments, tailor-made daily routines, interactive virtual try-on modules, and high-converting video-driven content.

Architecturally, Nuri leverages a modular TypeScript codebase powered by a reactive Vite frontend paired with an Express and Prisma backend. The client utilizes interactive WebGL canvas rendering for 3D fashion display models and real-time state synchronization via Supabase integration. The backend handles secure transactional workflows, user telemetry tracking, automated daily analytics background aggregation jobs, and AI recommendation engines. By integrating video reels, contextual digital magazines, dynamic currency conversion, and AI-driven conversational commerce widgets, Nuri redefines content-driven e-commerce for contemporary retail applications.

<br>

## Table of Contents
- [Description](#-nuri-next-gen-ai-powered-k-beauty--k-fashion-interactive-commerce-platform)
- [Features](#features)
- [Preview](#preview)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Installation & Setup](#installation--setup)
- [Usage Guide](#usage-guide)
- [API Reference](#api-reference)
- [Customization](#customization)
- [Future Enhancements](#future-enhancements)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)
- [Support](#support)
<br>

## Features

- **AI-Driven K-Beauty Routine Advisor**: Delivers personalized multi-step skincare routines derived from intelligent skin analysis and dynamic user questionnaire inputs.
- **Interactive 3D K-Fashion Rail**: Interactive WebGL hanging rail canvas allowing users to inspect items, rotate apparel models in 3D space, and preview fit dynamics.
- **Conversational Routine Chat Widget**: Embedded AI chatbot capable of handling real-time customer inquiries, suggesting compatible ingredients, and recommending products.
- **Shoppable Video Reels**: TikTok-style short-form video discovery feed where users can browse trends and directly add featured apparel or skincare items to their cart.
- **Curated Digital Magazine**: Editorial hub linking fashion and beauty articles directly with store catalog items for contextual storytelling and content-led commerce.
- **MySpace Personalized Dashboard**: User space tracking custom daily morning/evening skincare routines, order history, saved outfits, and personal preferences.
- **Multi-Currency Engine**: Automated client-side currency converter standardizing prices across global user locales.
- **Automated Analytics Aggregator**: Scheduled background cron job aggregating daily order volumes, session telemetry, and conversion analytics into database tables.
- **Role-Based Admin Panel**: Platform overview panel providing administrative insights into telemetry, revenue breakdown, content publishing, and database metrics.
- **Supabase Authentication & Storage**: User authentication engine supported by cloud asset storage for high-resolution video streams and 3D textures.
<br>

## Preview

| **Landing & 3D Interactive Rail** | **AI K-Beauty Skincare Advisor** |
| :---: | :---: |
| ![Landing Page Preview](https://placehold.co/600x400?text=Landing+Page+%26+3D+Rail) | ![AI Advisor Preview](https://placehold.co/600x400?text=K-Beauty+AI+Advisor) |

<br>

| **Shoppable Video Reels Feed** | **MySpace Personal Dashboard** |
| :---: | :---: |
| ![Video Reels Preview](https://placehold.co/600x400?text=Shoppable+Reels+Feed) | ![MySpace Preview](https://placehold.co/600x400?text=MySpace+Dashboard) |

<br>

## Tech Stack

| Technology | Purpose |
| :--- | :--- |
| **TypeScript** | Strict type-safety across frontend client interfaces and backend REST controllers |
| **React 18** | UI library for declarative, component-driven user interfaces |
| **Vite** | Next-generation frontend build tooling and lightning-fast HMR development server |
| **Node.js / Express** | Scalable HTTP server handling REST endpoints and server-side operations |
| **Prisma ORM** | Type-safe database client and migration tool for relational schemas |
| **Supabase** | Managed authentication backend and cloud media bucket storage |
| **Three.js / WebGL Canvas** | Interactive 3D rendering for clothing rail preview engines |
| **Tailwind CSS** | Utility-first CSS framework for custom responsive styling |
| **Node-Cron** | Automated backend background scheduler executing daily data aggregates |
<br>

## System Architecture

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
Nuri_/
├── 📁.github/                                             # GitHub repository configuration and workflows
│   └── 📁workflows/                                       # CI/CD automated pipeline workflows
│       └── ci.yml                                         # Continuous Integration workflow configuration
│
├── 📁backend/                                             # Node.js Express backend application
│   ├── 📁prisma/                                          # Prisma ORM schema and database migrations
│   │   ├── schema.prisma                                  # Database schema definition
│   │   └── seed.ts                                        # Database seeding script for initial data
│   │
│   ├── 📁src/                                             # Backend source code
│   │   ├── 📁jobs/                                        # Scheduled background workers and cron jobs
│   │   │   └── dailyAggregate.ts                          # Analytics aggregate background cron task
│   │   └── index.ts                                       # Server entry point and REST API routes
│   │
│   ├── .env.example                                       # Backend environment variables template
│   ├── package.json                                       # Backend dependencies and scripts configuration
│   └── tsconfig.json                                      # TypeScript compiler options for backend
│
├── 📁docs/                                                # Project documentation and hackathon planning
│   ├── Hackathon.md                                       # Hackathon pitch, objectives, and presentation docs
│   └── Nuri_Project_Plan.md                               # Comprehensive architectural roadmap and specification
│
├── 📁frontend/                                            # Vite React TypeScript client application
│   ├── 📁public/                                          # Public static assets
│   │   ├── robots.txt                                     # Search engine crawler instructions
│   │   └── sitemap.xml                                    # XML site structure map
│   │
│   ├── 📁src/                                             # Frontend source code
│   │   ├── 📁components/                                  # Reusable UI component library
│   │   │   ├── KBeautyAdvisorPanel.tsx                    # AI K-Beauty skin analysis and routine panel
│   │   │   ├── KFashionTryOnPanel.tsx                     # K-Fashion virtual fitting and 3D preview panel
│   │   │   ├── Layout.tsx                                 # Global application wrapper and navigation bar
│   │   │   └── RoutineChatWidget.tsx                      # Conversational assistant floating chat widget
│   │   │
│   │   ├── 📁context/                                     # Global React state context providers
│   │   │   └── AppContext.tsx                             # Unified application state, auth, and cart context
│   │   │
│   │   ├── 📁landing/                                       # Landing page design system and 3D canvas
│   │   │   ├── HangingRail3D.tsx                          # Three.js / Canvas 3D hanging clothing rail display
│   │   │   ├── LandingFooter.tsx                          # Interactive footer component for landing page
│   │   │   ├── LandingPage.tsx                            # Main hero landing page experience
│   │   │   ├── ProductModal.tsx                           # Detailed modal popup for catalog items
│   │   │   ├── ScrollSections.tsx                         # Scroll-triggered visual storytelling sections
│   │   │   ├── landing.css                                # Dedicated styling rules for landing UI
│   │   │   └── landingData.ts                             # Mock showcase metadata and featured items
│   │   │
│   │   ├── 📁lib/                                         # Utility functions and API integrations
│   │   │   ├── api.ts                                     # Axios HTTP client configuration and endpoint handlers
│   │   │   ├── currency.ts                                # Currency conversion and formatting utilities
│   │   │   └── supabase.ts                                # Supabase authentication client initialization
│   │   │
│   │   ├── 📁pages/                                       # Primary view routes and page layouts
│   │   │   ├── AdminPage.tsx                              # Platform metrics analytics and administrative dashboard
│   │   │   ├── AuthPage.tsx                               # User sign-in, registration, and social login interface
│   │   │   ├── MagazinePage.tsx                           # K-Beauty and fashion editorial magazine articles
│   │   │   ├── MySpacePage.tsx                            # Personalized user dashboard, routines, and order history
│   │   │   ├── ReelsPage.tsx                              # TikTok-style vertical video shopping discovery feed
│   │   │   └── ShopPage.tsx                               # E-commerce product catalog with filters and search
│   │   │
│   │   ├── App.tsx                                        # Main router and page component renderer
│   │   ├── index.css                                      # Tailwind and global CSS styling rules
│   │   ├── main.tsx                                       # Application root mount file
│   │   └── vite-env.d.ts                                  # Vite environment TypeScript definitions
│   │
│   ├── .env.example                                       # Frontend environment variables template
│   ├── index.html                                         # Single Page Application HTML entry point
│   ├── package.json                                       # Frontend dependencies and scripts configuration
│   ├── tsconfig.json                                      # TypeScript compilation settings for frontend
│   ├── vercel.json                                        # Deployment rules and rewrite routes for Vercel
│   └── vite.config.ts                                     # Vite bundler configuration and plugins
│
├── .gitattributes                                         # Git line ending and repository attributes configuration
├── .gitignore                                             # Git version control exclusions
└── LICENSE                                                # MIT open-source license file
```
<br>

## Installation & Setup

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **PostgreSQL Database**: Local or hosted instance (e.g., Supabase / Neon / AWS RDS)

---

### Step 1: Environmental Setup

Before launching the backend or frontend servers, configure the environment files for both microservices.

**Backend Configuration (`Nuri_/backend/.env`):**
```env
PORT=5000
DATABASE_URL="postgresql://postgres:password@localhost:5432/nuri_db?schema=public"
JWT_SECRET="your_jwt_secret_key_here"
OPENAI_API_KEY="your_openai_api_key_here"
```

**Frontend Configuration (`Nuri_/frontend/.env`):**
```env
VITE_API_BASE_URL="http://localhost:5000/api"
VITE_SUPABASE_URL="https://your-supabase-project.supabase.co"
VITE_SUPABASE_ANON_KEY="your-supabase-anon-key"
```

#

### Step 2: Backend Installation & Database Migration

Execute the following commands to install dependencies, initialize the database schema, seed default records, and boot the API server:

```bash
# Navigate to backend directory
cd Nuri_/backend

# Install node dependencies
npm install

# Run database schema migrations
npx prisma db push

# Seed initial store products and content
npx prisma db seed

# Start development server
npm run dev
```

#

### Step 3: Frontend Installation & Launch

Open a separate terminal session to launch the client application:

```bash
# Navigate to frontend directory
cd Nuri_/frontend

# Install node dependencies
npm install

# Start Vite preview server
npm start
```

The application will now be available at `http://localhost:5173`.

<br>

## Usage Guide

### 1. Generating a Personalized K-Beauty Skincare Routine
Navigate to the **Advisor** section in the app navigation bar. Select your skin type (e.g., Combination, Oily, Sensitive), specific skin concerns (e.g., Hyperpigmentation, Dehydration), and preferred routine duration. The AI engine processes these inputs to build a targeted AM/PM regimen.

```bash
# Example HTTP call trigger sent by the AI Advisor module:
curl -X POST http://localhost:5000/api/advisor/routine \
  -H "Content-Type: application/json" \
  -d '{
    "skinType": "Combination",
    "concerns": ["Barrier Support", "Acne Care"],
    "sensitivity": "Low"
  }'
```

### 2. Interacting with the 3D K-Fashion Rail
Go to the main **Landing Page** or **Shop Page**. Click and drag your cursor over the 3D garment viewport to rotate products 360 degrees. Select different color swatches to inspect physical textures rendered dynamically in WebGL canvas space.

### 3. Shoppable Video Reels Experience
Open the **Reels** tab to view vertical trend videos. When an item catches your eye, click the overlay product tag to instantly open the modal overview and add the item directly to your cart without pausing video playback.

<br>

## API Reference

### API Summary Table

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/advisor/routine` | Generates diagnostic skincare routines based on parameters | No |
| `GET` | `/api/products` | Retrieves product catalog with filtering & pagination | No |
| `GET` | `/api/products/:id` | Obtains granular product details and metadata | No |
| `POST` | `/api/analytics/events` | Logs telemetry event to database analytics buffer | No |
| `GET` | `/api/admin/metrics` | Fetches consolidated revenue, sales, and analytics data | Yes |

#

### 1) POST /api/advisor/routine
Generates a custom diagnostic routine recommendations list based on user skin parameters.

**Request Body:**
```json
{
  "skinType": "Dry",
  "concerns": ["Dehydration", "Redness"],
  "budgetTier": "Mid"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "routineType": "Hydration Repair",
    "steps": [
      {
        "step": 1,
        "category": "Cleanser",
        "productName": "Gentle Hydrating Cleanser",
        "reason": "Soothes active inflammation without stripping moisture barrier."
      },
      {
        "step": 2,
        "category": "Essence",
        "productName": "Snail Mucin 96 Power Essence",
        "reason": "Provides deep moisture retention for compromised skin."
      }
    ]
  }
}
```

#

### 2) GET /api/products
Returns a paginated list of catalog items filtered by category or tag.

**Request Query Parameters:**
```text
?category=skincare&limit=10&page=1
```

**Response:**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": "prod_109283",
      "name": "Centella Unscented Serum",
      "price": 19.99,
      "category": "Skincare",
      "inStock": true,
      "imageUrl": "https://cdn.nuri.app/products/serum.png"
    }
  ]
}
```

#

### 3) POST /api/analytics/events
Tracks user action metrics for daily background aggregation.

**Request Body:**
```json
{
  "eventType": "VIEW_PRODUCT",
  "productId": "prod_109283",
  "sessionId": "sess_8839210",
  "timestamp": "2023-10-24T12:00:00Z"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Telemetry event logged successfully."
}
```

#

### 4) GET /api/admin/metrics
Retrieves consolidated platform metrics, top-performing products, and session aggregations.

**Headers Required:**
```text
Authorization: Bearer <ADMIN_JWT_TOKEN>
```

**Response:**
```json
{
  "success": true,
  "metrics": {
    "totalRevenue": 48290.50,
    "totalOrders": 1240,
    "activeUsers": 3120,
    "topCategory": "Skincare"
  }
}
```

#

<br>

## Customization

- **Swap AI Recommendation Provider**: Modify the prompt structure or API handlers in `Nuri_/backend/src/index.ts` to connect to alternate LLM providers (e.g., Anthropic Claude, Google Gemini) instead of OpenAI.
- **Custom 3D Model Fabrics**: Replace 3D hanging rail meshes and materials inside `Nuri_/frontend/src/landing/HangingRail3D.tsx` to display custom 3D `.gltf` or `.glb` apparel models.
- **Extend Currency Support**: Edit `Nuri_/frontend/src/lib/currency.ts` to add custom exchange rates, localized symbols, and default regional currency configurations.
- **Modify Cron Schedule**: Adjust the execution frequency of the daily telemetry background job inside `Nuri_/backend/src/jobs/dailyAggregate.ts` using standard cron expressions (e.g., switching from daily at midnight `0 0 * * *` to hourly).
- **Theme & Branding Colors**: Customize the primary and secondary color palette inside `Nuri_/frontend/src/index.css` and `Nuri_/frontend/src/landing/landing.css` to align with custom brand guidelines.
<br>

## Future Enhancements

- **AR Skin Camera Analysis**: Real-time camera feed scanning for facial acne mapping, wrinkle detection, and skin barrier health measurement using WebRTC and TensorFlow.js.
- **Virtual Fitting Room (Body Measurement AI)**: Machine learning integration allowing users to upload personal measurements or photos for virtual clothing sizing preview.
- **Localized Multilingual Support**: Implementation of `react-i18next` for real-time translation across Korean, English, Japanese, and Spanish.
- **Integrated Live Commerce Streaming**: Real-time live streaming integration enabling creators to broadcast live video reviews with synchronized instant purchasing buttons.
- **Loyalty & Gamified Rewards System**: Tiered membership badges and skin quest challenges granting redeemable discount points for daily routine logging.
- **Webhooks & Order Fulfillments Integration**: Automated integration with Shopify, ShipStation, and Stripe Webhooks for real-time inventory management and tracking dispatch.
<br>

## Contributing

We welcome contributions from open-source developers, UI designers, and K-Beauty enthusiasts! Follow the step-by-step process below to submit your changes.

#

### How To Contribute

1. Fork the repository on GitHub (`https://github.com/FrostByte-49/Nuri`).
2. Clone your local fork to your workspace:
   ```bash
   git clone https://github.com/YOUR_USERNAME/Nuri.git
   ```
3. Create a feature branch with a descriptive name:
   ```bash
   git checkout -b feature/amazing-kbeauty-feature
   ```
4. Commit your changes following semantic commit guidelines:
   ```bash
   git commit -m "feat: add real-time routine ingredients breakdown component"
   ```
5. Push the changes to your remote repository branch:
   ```bash
   git push origin feature/amazing-kbeauty-feature
   ```
6. Open a Pull Request targeting the `main` branch of the upstream repository with a comprehensive explanation of your updates.

#

### Areas For Contribution

- **3D Graphics & Animations**: Optimizing WebGL canvas frame rates and adding realistic fabric shading inside Three.js components.
- **AI Prompt Tuning**: Enhancing accuracy and personalized explanations inside the K-Beauty Routine Advisor.
- **Unit & End-to-End Testing**: Adding test coverage using Vitest for React components and Supertest for Express endpoints.
- **Performance Optimization**: Code splitting Vite bundles and lazy-loading media items in the Reels feed.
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

If you find Nuri useful or inspiring, please consider giving the repository a ⭐️ on GitHub and sharing it with developers interested in AI-driven e-commerce!

<br>

<!-- Minimal Documentation Badge -->
<p align="right">
  <a href="https://trywharf.vercel.app/" target="_blank">
    <img src="https://res.cloudinary.com/dhn92qb61/image/upload/v1782741355/wharf_badge__qguiv.png" alt="Documented By Wharf" width="200" height="auto" />
  </a>
</p>
