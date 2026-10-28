# BUNLO (बुन लो) — Production-Grade Artisanal Knitwear E-Commerce

> **बुन लो (Bun Lo)** — *Hindi for "Knit it" or "Weave it"*  
> An uncompromising, high-craft direct-to-consumer e-commerce platform dedicated to hand-knitted Himalayan and Andean virgin wool, alpaca cardigans, heritage shawls, hand-woven mufflers, fleece-lined gloves, and collectible crochet charms.

[![Next.js](https://img.shields.io/badge/Next.js-15_App_Router-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5_Strict-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v3.4-38bdf8?logo=tailwind-css)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_%2B_RLS-3ecf8e?logo=supabase)](https://supabase.com/)
[![Railway](https://img.shields.io/badge/Railway-Express_Backend-0B0D0E?logo=railway)](https://railway.app/)
[![Razorpay](https://img.shields.io/badge/Razorpay-Standard_Checkout_%2B_Webhooks-0C2340?logo=razorpay)](https://razorpay.com/)
[![Resend](https://img.shields.io/badge/Resend-Transactional_Email-000000?logo=resend)](https://resend.com/)
[![Security Hardened](https://img.shields.io/badge/Security-66--Point_Hardened-darkgreen)](#security-architecture)

---

## 1. Project Overview & Aesthetic Manifesto

BUNLO is architected to bring editorial high fashion and physical tactile warmth to digital e-commerce. Built with the craft sensibilities of boutique luxury fashion houses and the resilience of financial-grade infrastructure, BUNLO rejects generic "AI slop" in favor of:

1. **Physical Motion & Kinetic Polish**: A flagship **Scroll-Driven Radial Blur Dispersion** hero animation where 12 perimeter photographs drift along radial vectors $(dx, dy)$, scale up ($1.0 \to 1.18$), blur ($0\text{px} \to 22\text{px}$), and fade out while the central typography remains razor-sharp before seamlessly revealing the product collection.
2. **Editorial Typography & Hierarchy**: Strict dual-type system pairing the organic geometric warmth of **Plus Jakarta Sans** with the mechanical utilitarian precision of **IBM Plex Mono** for numbering, SKUs, and pricing.
3. **Decoupled Architecture with Zero Client-Trust**: Next.js App Router deployed on Vercel handling client interaction and server rendering, communicating with a hardened Node.js / Express API service on Railway backed by Supabase PostgreSQL with 100% Row-Level Security (RLS).
4. **Resilient Commerce Pipeline**: Canonical server-side price lookup on Razorpay Order creation (`razorpay.orders.create`), client-side signature verification (`crypto.timingSafeEqual`), signed idempotency-checked webhook ingestion (`x-razorpay-signature`), atomic inventory decrementing with Postgres row-level locks, and automated transactional email dispatch via Resend.
5. **Privacy-Preserving Telemetry**: Frontend session replay via OpenReplay with strict PII and payment input masking, paired with Sentry end-to-end exception tracking and performance tracing.

---

## 2. High-Level System Architecture

```mermaid
flowchart TD
    subgraph Client ["Client Browser (Desktop & Mobile)"]
        UI["BUNLO Next.js UI<br/>(Radial Blur Hero, Grid, PDP, Drawer)"]
        RZPModal["Razorpay Standard Checkout<br/>(UPI QR / Intent, Cards, Netbanking)"]
        OR["OpenReplay SDK<br/>(Masked Session Tracking)"]
        SentryFE["Sentry Frontend SDK<br/>(Crash & Web Vitals)"]
    end

    subgraph EdgeFrontend ["Frontend Hosting (Vercel)"]
        NextRSC["Next.js 15 App Router<br/>(React Server Components & SSR)"]
        NextAPI["Edge Route Handlers<br/>(BFF Proxy & Session Cache)"]
    end

    subgraph BackendAPI ["Core API & Workers (Railway)"]
        ExpressApp["Express / TypeScript API<br/>(Zod Validated, Helmet, CORS)"]
        RateLimiter["Memory / Token Bucket<br/>(Tiered Rate Limiter)"]
        OrderCreator["Order Creator Service<br/>(Server Price Lookup & Order Binding)"]
        SigVerifier["HMAC Signature Verifier<br/>(timingSafeEqual Defense)"]
        RazorpayHandler["Razorpay Webhook Worker<br/>(Raw Body Verification & Idempotency)"]
        EmailWorker["Resend Notification Worker<br/>(Order Confirmations & Receipts)"]
        SentryBE["Sentry Backend SDK<br/>(Trace & Exception Pipeline)"]
    end

    subgraph DataLayer ["Data & Storage (Supabase)"]
        PG["PostgreSQL Database<br/>(UUIDv7, RLS on 100% Tables)"]
        Storage["Supabase Storage<br/>(Private Buckets, CDN Signed URLs)"]
        Auth["Supabase Auth<br/>(JWT, MFA, Secure Cookies)"]
    end

    subgraph External ["External Third-Party Services"]
        Razorpay["Razorpay Payments<br/>(Orders API & Webhooks)"]
        Resend["Resend API<br/>(Transactional Mail Delivery)"]
        SentryCloud["Sentry.io<br/>(Issue & Alert Management)"]
        OpenReplayCloud["OpenReplay<br/>(Replay Streams)"]
    end

    UI --> NextRSC
    NextRSC --> NextAPI
    NextAPI --> ExpressApp
    ExpressApp --> RateLimiter
    ExpressApp --> OrderCreator
    OrderCreator --> PG
    OrderCreator --> Razorpay
    OrderCreator -->> UI
    UI --> RZPModal
    RZPModal -->> UI
    UI --> SigVerifier
    SigVerifier --> PG
    Razorpay --> RazorpayHandler
    RazorpayHandler --> PG
    RazorpayHandler --> EmailWorker
    EmailWorker --> Resend
    UI -.-> OR
    UI -.-> SentryFE
    ExpressApp -.-> SentryBE
    OR -.-> OpenReplayCloud
    SentryFE -.-> SentryCloud
    SentryBE -.-> SentryCloud
```

---

## 3. Technology Stack & Key Libraries

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | Next.js (App Router) | `15.x` | React Server Components, Static Optimization, Edge Route Handlers |
| **Frontend Language** | TypeScript | `5.5+` | End-to-end type safety, strict mode, zero `any` policy |
| **Styling & Motion** | Tailwind CSS + Framer Motion | `v3.4 / v11` | Kinetic transitions, layout physics, responsive fluid typography |
| **UI Primitive Layer** | Radix UI / Lucide React | `Latest` | Accessible headless primitives (dialogs, drawers, screen-reader labels) |
| **Backend Runtime** | Node.js (LTS) / Express | `v20.x / v4.19` | Dedicated commerce API, webhook processing, order orchestration |
| **Validation Engine** | Zod | `3.23+` | Strict schema validation (`.strict()`) on 100% of network payloads |
| **Database & Auth** | Supabase (PostgreSQL) | `v15+` | Relational storage, UUIDv7 keys, Row-Level Security, JWT Auth |
| **Payment Gateway** | Razorpay SDK (`razorpay`) | `v2.9+` | Orders API, Standard Checkout modal (UPI/Cards/Netbanking), webhook signature verification |
| **Email Delivery** | Resend SDK | `v3+` | React-templated transactional receipts, shipping notifications |
| **Observability** | Sentry (`@sentry/nextjs`, `@sentry/node`) | `v8+` | Distributed tracing, performance monitoring, automated alerting |
| **Session Replay** | OpenReplay Tracker | `Latest` | User experience diagnostics with strict PII & input masking |
| **Knowledge Graph** | Graphify (`graphifyy`) | `v0.9.73` | Codebase architecture comprehension, AST relationship tracking |

---

## 4. Repository & Project Structure

The project follows a clean monorepo or structured multi-service workspace layout:

```text
D:\Bunno\
├── .agents/                    # Agent skills, workflows, and always-on rules
│   ├── rules/                  # Workspace enforcement rules (graphify.md, security.md)
│   ├── skills/                 # Installed skills (emil-design-eng, impeccable, graphify)
│   └── workflows/              # Standard operating workflows
├── apps/
│   ├── web/                    # Next.js 15 Frontend Application (Vercel)
│   │   ├── app/                # App router (page.tsx, layout.tsx, shop/, product/[slug]/)
│   │   ├── components/         # UI components
│   │   │   ├── hero/           # Sticky Radial Dispersion Animation components
│   │   │   ├── collection/     # 3-column staggered product grid & cards
│   │   │   ├── pdp/            # Product Detail Page view & interactive steppers
│   │   │   ├── cart/           # Slide-out 420px Cart Drawer & line item controls
│   │   │   ├── navigation/     # Header bar & full-screen 01/02/03 menu overlay
│   │   │   └── ui/             # Atomic buttons, badges, toasts, hairline dividers
│   │   ├── hooks/              # Custom hooks (useCart, useScrollProgress, useToast)
│   │   ├── lib/                # Client utilities, API client, OpenReplay & Sentry init
│   │   ├── styles/             # Global CSS, font definitions, scroll keyframes
│   │   ├── types/              # Frontend domain models & DTO definitions
│   │   ├── next.config.mjs     # Security headers, CSP, image optimization whitelist
│   │   ├── tailwind.config.ts  # Color tokens (#111111, #E84A27, #FFFFFF, fonts)
│   │   └── package.json
│   │
│   └── api/                    # Node.js / Express Backend Service (Railway)
│       ├── src/
│       │   ├── config/         # Zod validated env vars, database connection pools
│       │   ├── middleware/     # Helmet, CORS, RateLimiter, AuthGuard, ErrorHandler
│       │   ├── modules/
│       │   │   ├── products/   # Catalog query handlers, category filtering
│       │   │   ├── cart/       # Cart state validation, price verification
│       │   │   ├── checkout/   # Razorpay order generation & HMAC-SHA256 signature verification
│       │   │   ├── webhooks/   # Raw Razorpay signature verification & event worker
│       │   │   └── orders/     # Order tracking, customer history, status updates
│       │   ├── services/       # Supabase client, Razorpay service, Resend mailer
│       │   ├── utils/          # Logger (Pino with PII redaction), crypto helpers
│       │   └── index.ts        # Express server bootstrap & graceful shutdown hooks
│       ├── Dockerfile          # Production multi-stage Alpine Docker container
│       ├── tsconfig.json
│       └── package.json
│
├── packages/
│   └── shared/                 # Shared types, Zod schemas, product constants, error codes
│       ├── src/
│       │   ├── schemas/        # Shared DTO Zod validation schemas
│       │   ├── types/          # Database & domain entities
│       │   └── constants/      # Sizing charts, categories, wool care guidelines
│       └── package.json
│
├── supabase/                   # Supabase migrations, seed data, RLS scripts
│   ├── migrations/             # SQL schema files (tables, indexes, RLS policies, triggers)
│   ├── seed.sql                # Initial handcrafted artisanal product catalog
│   └── config.toml
│
├── tests/                      # Automated test suite (Vitest + Playwright)
│   ├── unit/                   # Zod schemas, cart calculations, signature validation
│   ├── integration/            # API endpoints, inventory locks, rate-limiting
│   ├── e2e/                    # Playwright tests for Hero dispersion, Cart, PDP, Checkout
│   └── security/               # 66-point automated security compliance harness
│
├── ARCHITECTURE.md             # End-to-end technical architecture & data models
├── DESIGN.md                   # Visual design language, tokens, scroll physics math
├── PRD.md                      # Product Requirements Document & user personas
├── SECURITY.md                 # 66-Point Security Implementation Specification
├── Explanation.md              # Living codebase encyclopedia & code walkthrough
├── skills-lock.json            # Agent skills dependency tracking lockfile
└── README.md                   # Master project guide (this document)
```

---

## 5. Environment Variable Matrix

Security Rule: **Never prefix server-side secrets with `NEXT_PUBLIC_`.**  
Below is the strict isolation matrix between the Frontend (Vercel) and Backend (Railway):

### A. Frontend Environment (`apps/web/.env.local` / Vercel Dashboard)
| Variable Name | Required | Description | Example / Target |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_APP_URL` | **Yes** | Canonical web address of the storefront | `https://bunlo.com` (or `http://localhost:3000`) |
| `NEXT_PUBLIC_API_URL` | **Yes** | Address of the Railway backend API | `https://api.bunlo.com` (or `http://localhost:4000`) |
| `NEXT_PUBLIC_SUPABASE_URL` | **Yes** | Supabase project endpoint | `https://xyzproject.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Yes** | Public Supabase anonymous client key | `eyJhbGciOi...` (Safe for public reads with RLS) |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | **Yes** | Public Razorpay Key ID for client modal | `rzp_live_...` / `rzp_test_...` |
| `NEXT_PUBLIC_SENTRY_DSN` | **Yes** | Sentry client telemetry ingestion DSN | `https://abc@sentry.io/123` |
| `NEXT_PUBLIC_OPENREPLAY_PROJECT_KEY`| **Yes** | OpenReplay public tracker key | `abc123xyz` |
| `SENTRY_AUTH_TOKEN` | *Build* | Private token for uploading source maps | Secret (Vercel Build Environment Only) |

### B. Backend Environment (`apps/api/.env` / Railway Dashboard)
| Variable Name | Required | Description | Security Classification |
| :--- | :--- | :--- | :--- |
| `PORT` | **Yes** | Server listening port | Standard (Default: `4000`) |
| `NODE_ENV` | **Yes** | Environment mode | `production` / `development` |
| `ALLOWED_ORIGIN` | **Yes** | CORS authorized frontend domain | `https://bunlo.com` (strict, no wildcard) |
| `DATABASE_URL` | **Yes** | Direct PostgreSQL pooling connection string | **CRITICAL SECRET** (Server-only) |
| `SUPABASE_URL` | **Yes** | Supabase project API URL | Standard Server URL |
| `SUPABASE_SERVICE_ROLE_KEY` | **Yes** | Bypass-RLS internal admin service key | **CRITICAL SECRET** (Never expose to client) |
| `SUPABASE_JWT_SECRET` | **Yes** | JWT secret for verifying auth session tokens| **HIGH SECRET** |
| `RAZORPAY_KEY_ID` | **Yes** | Razorpay Key ID for server API requests | Standard Server ID |
| `RAZORPAY_KEY_SECRET` | **Yes** | Razorpay Key Secret for HMAC verification | **CRITICAL SECRET** (Server-only) |
| `RAZORPAY_WEBHOOK_SECRET` | **Yes** | Webhook signature verification secret | **CRITICAL SECRET** (`sec_...` / custom string) |
| `RESEND_API_KEY` | **Yes** | Transactional email provider token | **HIGH SECRET** (`re_...`) |
| `EMAIL_FROM_ADDRESS` | **Yes** | Verified sender email address | `orders@bunlo.com` |
| `SENTRY_DSN` | **Yes** | Sentry backend exception ingestion DSN | Server URL |
| `REDIS_URL` | Optional| Distributed rate limiting and cache store | Connection string |

---

## 6. Step-by-Step Local Development Setup

### Prerequisites
1. **Node.js**: v20.15.0 LTS or later installed (`node -v`).
2. **Package Manager**: `npm` or `pnpm` (`npm -v`).
3. **Python & uv**: Python 3.11+ and `uv` installed (for `graphify` knowledge graph updates).
4. **Git**: Version 2.40+ installed.

### Setup Instructions

```bash
# 1. Clone the repository and enter workspace
git clone https://github.com/your-org/bunlo.git
cd Bunno

# 2. Install workspace dependencies
npm install

# 3. Configure Frontend Environment
cp apps/web/.env.example apps/web/.env.local
# Edit apps/web/.env.local with NEXT_PUBLIC_RAZORPAY_KEY_ID

# 4. Configure Backend Environment
cp apps/api/.env.example apps/api/.env
# Edit apps/api/.env with your Supabase, Razorpay, and Resend development keys

# 5. Run Database Migrations (Supabase)
# Option A: Local Supabase CLI
npx supabase start
npx supabase db reset

# Option B: Remote Supabase Project
# Execute supabase/migrations/20261026_init_schema.sql in the Supabase SQL Editor

# 6. Start the Development Servers Concurrently
npm run dev

# Frontend running at http://localhost:3000
# Backend API running at http://localhost:4000
```

---

## 7. Testing & Verification Commands

BUNLO enforces a zero-tolerance policy for broken types, failing tests, or unverified security controls:

```bash
# Typecheck entire workspace (Frontend, Backend, Shared)
npm run typecheck

# Lint workspace with security plugins
npm run lint

# Run Unit & Integration Tests (Vitest)
npm run test

# Run End-to-End Browser Tests (Playwright)
npm run test:e2e

# Run the Automated 66-Point Security Compliance Test Suite
npm run test:security

# Re-extract and update the Graphify Knowledge Graph
graphify update .
```

---

## 8. Production Deployment Protocols

### A. Supabase (Database & Storage)
1. Link your remote Supabase project: `npx supabase link --project-ref <your-project-id>`.
2. Push all migrations: `npx supabase db push`.
3. Verify that Row-Level Security (RLS) is active on 100% of tables: `SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';`.
4. Ensure the `product-images` storage bucket is public for reads, and private/authenticated for uploads.

### B. Railway (Backend API Service)
1. Deploy from the root repository targeting `apps/api/Dockerfile`.
2. Set environment variables in the Railway dashboard using the Backend Matrix above.
3. Configure the Railway private network link to Supabase if using self-hosted instances.
4. Set health check path to `/api/health` with a 5-second interval.

### C. Vercel (Next.js Storefront)
1. Link GitHub repository to Vercel targeting the `apps/web` root directory.
2. Configure environment variables in the Vercel dashboard using the Frontend Matrix above.
3. Verify that `productionBrowserSourceMaps` is disabled to prevent leaking source maps publicly.
4. Ensure domain headers enforce strict Content-Security-Policy (CSP), HSTS, and Frame Denial.

### D. Razorpay Webhooks Configuration
1. In the Razorpay Dashboard, navigate to **Settings > Webhooks > Add New Webhook**.
2. Set Webhook URL to `https://api.bunlo.com/api/webhooks/razorpay` (or your Railway backend URL).
3. Set Secret: Enter a strong random secret and copy it into Railway's `RAZORPAY_WEBHOOK_SECRET`.
4. Select active events to listen for:
   - `order.paid`
   - `payment.captured`
   - `payment.failed`
5. Click **Create Webhook** and test using Razorpay's test mode triggers.

---

## 9. Security & Governance

For complete details on threat modeling, vulnerability disclosure, and our implementation of all 66 security controls, refer to [SECURITY.md](file:///D:/Bunno/SECURITY.md).

For the living architectural encyclopedia and deep-dive code walkthroughs of every file in the codebase, consult [Explanation.md](file:///D:/Bunno/Explanation.md).
