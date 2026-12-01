# BUNLO (बुन लो) — Living Codebase Encyclopedia (`Explanation.md`)

> This document serves as the architectural and functional encyclopedia for the BUNLO codebase. For every file created or modified in the repository, this file records its **File Path & Name**, **Why This File Exists** (architectural purpose), **What It Does** (functional responsibilities), and a **Detailed Code Walkthrough** (explaining key functions, security checks, state logic, and data flow).

---

## 1. Documentation & Architecture Manifests

### 1.1 `README.md`
* **File Path & Name**: `D:\Bunno\README.md`
* **Why This File Exists**: Serves as the primary onboarding entry point, engineering overview, and operational runbook for developers, DevOps engineers, and contributors.
* **What It Does**:
  * Outlines the brand concept, aesthetic manifesto, and system capabilities of BUNLO.
  * Visualizes the multi-tier architecture diagram across Vercel, Railway, Supabase, Razorpay, and Resend.
  * Details the complete environment variable matrix, strictly separating public client keys (`NEXT_PUBLIC_RAZORPAY_KEY_ID`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) from private server secrets (`RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`).
  * Provides step-by-step local setup instructions, testing commands, and deployment protocols.
* **Detailed Code Walkthrough**:
  * *Section 1 (Overview & Manifesto)*: Establishes the artisanal luxury positioning, Himalayan/Andean wool roots, and kinetic scroll dispersion goals.
  * *Section 2 (Architecture Diagram)*: Mermaid flowchart showing customer traffic flowing through Next.js 15, into the Railway Express API, Supabase PostgreSQL, and third-party APIs.
  * *Section 5 (Environment Matrix)*: Clearly demarcates the boundaries between frontend public tokens and backend server secrets, enforcing that `RAZORPAY_KEY_SECRET` and `SUPABASE_SERVICE_ROLE_KEY` are never client-facing.
  * *Section 6 & 7 (Setup & Verification)*: Details exact setup commands (`npm install`, `npm run dev`) and test execution targets (`npm run test:security`, `npm run typecheck`).

---

### 1.2 `PRD.md` (Product Requirements Document)
* **File Path & Name**: `D:\Bunno\PRD.md`
* **Why This File Exists**: Defines the business requirements, user personas, product catalog taxonomy, user journeys, and functional specifications governing the entire platform.
* **What It Does**:
  * Details the 3 core user personas (Ethical Luxury Connoisseur, Thoughtful Gifter, Artisan Operations Lead).
  * Formalizes the catalog hierarchy: Sized knitwear (Sweaters, Cardigans, Gloves), One-size wraps (Shawls, Mufflers), and Collectible Crochet Charms.
  * Distinguishes between Ready-to-Ship (RTS) inventory and Made-to-Order (MTO) lead-time workflows.
  * Sets exact UI/UX specifications for the 7 primary customer-facing screens.
* **Detailed Code Walkthrough**:
  * *Section 2 (Personas)*: Profiles behavioral traits, core needs, and pain points to inform UX decisions like transparent fiber composition and instant cart feedback.
  * *Section 3 (Catalog & Inventory Rules)*: Establishes the distinction between RTS (reserved atomically during checkout) and MTO items (artisan queueing with 7–14 day lead times) with INR (₹) paise pricing.
  * *Section 4 (Screen Specifications)*:
    * *Screen 1 (Hero)*: Specifies the 12 perimeter photographs, central typography, and scroll dispersion mechanics.
    * *Screen 2 (Navigation)*: Details the full-screen overlay with monospace `01 SHOP`, `02 OUR WOOL`, `03 CONTACT` links.
    * *Screen 3 (Collection Grid)*: Outlines the 3-column staggered layout, 4:5 portrait card ratio, and hover zoom.
    * *Screen 4 (PDP)*: Details the two-column view, size pills, quantity stepper, full-width `ADD TO CART` pill, and 2.6s bottom-right toast.
    * *Screen 5 (Cart Drawer)*: Specifies the 420px slide-out drawer, empty state, and Razorpay Standard Checkout integration with UPI QR/Intent, cards, and netbanking.
    * *Screen 6 & 7 (Our Wool & Footer)*: Details the asymmetric heritage layout and monumental cropped `BUNLO` watermark.

---

### 1.3 `DESIGN.md` (Design System & Visual Specification)
* **File Path & Name**: `D:\Bunno\DESIGN.md`
* **Why This File Exists**: Acts as the single source of truth for visual tokens, typography, component geometry, and mathematical formulas for physical animations.
* **What It Does**:
  * Codifies the color palette (`#FFFFFF`, `#111111`, `#E84A27`, `#767676`, `#E5E5E5`, `#F9F9F9`, `#EFEFEF`).
  * Establishes the dual-font system pairing **Plus Jakarta Sans** with **IBM Plex Mono**.
  * Formulates the exact mathematical equations governing the scroll-driven radial blur dispersion hero animation.
  * Enforces the 8-point spacing grid and component-level accessibility guidelines.
* **Detailed Code Walkthrough**:
  * *Section 2 (Color Tokens)*: Defines semantic tokens like `--bunlo-canvas`, `--bunlo-ink`, and `--bunlo-terracotta` with exact Hex codes.
  * *Section 3 (Typography)*: Sets tracking values (e.g. `0.28em` for `B U N L O` wordmark, `0.18em` for eyebrows) and font pairing rules.
  * *Section 5 (Radial Blur Physics)*:
    * Formulates the dispersion vectors: $dx_i(p) = p \cdot D \cdot \cos(\theta_i)$, $dy_i(p) = p \cdot D \cdot \sin(\theta_i)$ for the 12 perimeter photographs.
    * Defines the scale transition: $S(p) = 1.0 + 0.18 \cdot p$ ($1.0 \to 1.18$).
    * Defines the Gaussian blur formula: $B(p) = 22 \cdot p\text{ px}$ ($0\text{px} \to 22\text{px}$).
    * Details opacity curves: perimeter images attenuate between $p \in [0.20, 0.95]$ while central subtitles fade early ($p \in [0.0, 0.40]$), keeping the main headline sharp.
    * Restricts animation to composite-only properties (`transform`, `filter`, `opacity`) with `will-change` hints for 60fps locked execution.

---

### 1.4 `ARCHITECTURE.md` (System Architecture & Data Specification)
* **File Path & Name**: `D:\Bunno\ARCHITECTURE.md`
* **Why This File Exists**: Details the technical infrastructure, database entity relationships, data flow sequences, and external service contracts.
* **What It Does**:
  * Defines the decoupled architecture between Next.js (Vercel) and Express (Railway).
  * Provides complete Mermaid Entity-Relationship (ER) models for 10 core entities (`users`, `products`, `product_variants`, `product_images`, `carts`, `cart_items`, `orders`, `order_items`, `webhook_events`, `audit_logs`).
  * Details Supabase Row Level Security (RLS) policies for every table in the `public` schema.
  * Documents the Razorpay Checkout and Webhook verification lifecycle with raw body signature checks, client signature verification with `crypto.timingSafeEqual`, and event idempotency.
  * Details the PostgreSQL atomic inventory reservation procedure (`reserve_variant_inventory`) preventing overselling race conditions.
* **Detailed Code Walkthrough**:
  * *Section 3 (ER Diagram)*: Models relational mapping with foreign keys, index structures, and UUIDv7 primary keys with Razorpay order, payment, and signature fields.
  * *Section 4 (Database DDL & RLS)*: Shows full SQL statements enabling RLS and defining least-privilege policies.
  * *Section 5 (Razorpay Sequence Diagram)*: Visualizes step-by-step sequence from customer checkout click through canonical price lookup, Razorpay order creation, client modal handling, synchronous HMAC verification, async signed webhook ingestion, and Resend email dispatch.
  * *Section 6 (Concurrency Control)*: Shows the PL/pgSQL function using `SELECT ... FOR UPDATE` to atomically check and decrement inventory.

---

### 1.5 `SECURITY.md` (66-Point Security Implementation Specification)
* **File Path & Name**: `D:\Bunno\SECURITY.md`
* **Why This File Exists**: Serves as the comprehensive threat model and implementation verification record for all 66 mandatory security controls across the application.
* **What It Does**:
  * Categorizes threats and mitigations into 7 distinct domains:
    * A. Secrets, Credentials & Environment Hygiene (Controls 1–9)
    * B. Authentication, Session Management & Access Control (Controls 10–21)
    * C. Database, Cloud & Infrastructure Security (Controls 22–28)
    * D. API, Input Validation & Injection Defense (Controls 29–40)
    * E. Payments, Webhooks, Business Logic & Concurrency (Controls 41–45)
    * F. Network, Headers, Rate Limiting & Timeouts (Controls 46–51)
    * G. Observability, Logging, AI Safety & Supply Chain / CI-CD (Controls 52–66)
  * Outlines the Incident Response Protocol and Point-In-Time Recovery (PITR) runbook.
* **Detailed Code Walkthrough**:
  * *Every Control (1 through 66)*: Rigorously details:
    1. **Threat**: Specific vulnerability or attack vector.
    2. **Mitigation**: Architectural control and defensive posture.
    3. **Implementation**: Codebase location and configuration file enforcing the rule.
    4. **Audit**: Verification test method (unit test, integration test, or penetration check).

---

### 1.6 `.gitignore`
* **File Path & Name**: `D:\Bunno\.gitignore`
* **Why This File Exists**: Enforces repository hygiene and prevents accidental leakage of build artifacts, dependencies, local cache files, or environment secrets to git.
* **What It Does**:
  * Excludes `node_modules/`, `.next/`, `dist/`, build artifacts, and coverage reports.
  * Enforces Security Controls 2 & 5 by ignoring all `.env` and `.env*.local` secret files while tracking safe `.env.example` templates.
  * Excludes local Antigravity runtime directories and Graphify cache files (`graphify-out/cache/`).

### 1.7 `vercel.json`
* **File Path & Name**: `D:\Bunno\vercel.json`
* **Why This File Exists**: Configures Vercel Services deployment from the monorepo root so all traffic (including `/api/*`) routes to the unified Next.js 15 storefront (`apps/web`) rather than the legacy Express service (`apps/api`).
* **What It Does**:
  * Declares the `web` service rooted at `apps/web` with `framework: "nextjs"` and a `buildCommand` that compiles `@bunlo/shared` before running `next build`.
  * Routes all incoming requests (`/(.*)`) to the `web` service so Next.js Route Handlers handle checkout, products, health, and Razorpay webhooks.

---

## 2. Agent Skills, Rules & Knowledge Graph Configuration

### 2.1 `skills-lock.json`
* **File Path & Name**: `D:\Bunno\skills-lock.json`
* **Why This File Exists**: Tracks installed agent skills, remote sources, paths, and cryptographic SHA-256 integrity hashes.
* **What It Does**:
  * Records the exact versions and origins of all installed AI skills (including `impeccable`, `design-taste-frontend`, `graphify`, `emil-design-eng`, `animate`, and `apple-design`).
* **Detailed Code Walkthrough**:
  * Schema version `1` storing alphabetically sorted skill entries, verifying no unauthorized modifications have occurred to installed skill files.

### 2.2 `.agents/rules/graphify.md`
* **File Path & Name**: `D:\Bunno\.agents\rules\graphify.md`
* **Why This File Exists**: An always-on agent rule that instructs coding assistants to query the `graphify-out/` knowledge graph before answering codebase questions and to update the graph after code modifications.
* **What It Does**:
  * Directs the assistant to run `graphify query "<question>"`, `graphify path`, or `graphify explain` rather than reading raw files in bulk.
  * Mandates running `graphify update .` after modifying codebase files.

### 2.3 `.agents/workflows/graphify.md`
* **File Path & Name**: `D:\Bunno\.agents\workflows\graphify.md`
* **Why This File Exists**: Standard operating workflow for triggering full-pipeline knowledge graph generation on the project workspace.
* **What It Does**:
  * Defines the execution pattern for `/graphify .` to parse files, extract relationships, run Louvain community detection, and output `graph.json`, `graph.html`, and `GRAPH_REPORT.md`.

---

## 3. Shared Domain Package (`packages/shared`)

### 3.1 `packages/shared/src/types/index.ts`
* **File Path & Name**: `packages/shared/src/types/index.ts`
* **Why This File Exists**: Serves as the single canonical source of TypeScript type definitions and interfaces shared between the Next.js frontend storefront and the Express backend API service.
* **What It Does**:
  * Eliminates drift between client and server data contracts.
  * Formalizes product models (`Product`, `ProductVariant`, `ProductImage`, `ProductCategory`, `ProductSize`).
  * Establishes cart and order lifecycles (`CartLineItem`, `CartState`, `Order`, `OrderItem`, `OrderStatus`).
  * Defines standardized API responses (`ApiResponse<T>`, `ApiErrorResponse`).
* **Detailed Code Walkthrough**:
  * Exports union types `ProductCategory` and `ProductSize`.
  * Defines `CartLineItem` with calculated prices in integer cents, variant attributes, and Made-to-Order flags.
  * Defines `Order` with Stripe session linkage, tracking numbers, and financial cents calculations.

### 3.2 `packages/shared/src/schemas/index.ts`
* **File Path & Name**: `packages/shared/src/schemas/index.ts`
* **Why This File Exists**: Implements runtime request validation schemas using Zod to enforce Zero Client Trust across all external boundaries.
* **What It Does**:
  * Validates checkout session creation payloads against injection, negative quantities, and missing parameters.
  * Validates query parameters for catalog searching and pagination.
* **Detailed Code Walkthrough**:
  * `createCheckoutSessionSchema`: Ensures array of items is non-empty, quantities are positive integers $\le 10$, and variant IDs conform to UUID formatting.
  * `orderAddressSchema`: Enforces valid shipping postal codes and country abbreviations.

### 3.3 `packages/shared/src/constants/products.ts`
* **File Path & Name**: `packages/shared/src/constants/products.ts`
* **Why This File Exists**: Contains canonical seed catalog items, artisan provenance data, and the 12 perimeter photographs powering the hero dispersion animation.
* **What It Does**:
  * Provides instant offline fallback and development catalog data without requiring live Supabase credentials.
  * Maps 12 high-resolution artisan photography assets to polar coordinates for physical animation.
* **Detailed Code Walkthrough**:
  * `HERO_PERIMETER_PHOTOS`: Array of 12 photography assets with radial indices $0 \dots 11$, titles, and descriptive alt text (`hero-8` uses the local asset `/images/tuto.jpeg` served from `apps/web/public/images/tuto.jpeg`).
  * `INITIAL_PRODUCTS`: 6 launch collections (e.g. *Himachal Hand-Spun Wool Cardigan*, *Andean Chunky Alpaca Crewneck*, *Cusco Heritage Fringe Shawl*, *Ribbed Highland Muffler*, *Fleece-Lined Nordic Mittens*, *Artisan Crochet Strawberry Charm*).

---

## 4. Database Migrations & Seed (`supabase/`)

### 4.1 `supabase/migrations/20261026_init_schema.sql`
* **File Path & Name**: `supabase/migrations/20261026_init_schema.sql`
* **Why This File Exists**: Establishes the relational database schema, performance indexes, Row Level Security (RLS) policies, and atomic inventory locking procedures in PostgreSQL.
* **What It Does**:
  * Creates 10 core commerce tables with strict foreign key constraints.
  * Enables 100% RLS across all tables, denying unauthorized modifications by default.
  * Implements `reserve_variant_inventory(p_variant_id, p_quantity)` with `SELECT ... FOR UPDATE` row locking to prevent race conditions.
  * Configures automatic `updated_at` triggers and performance B-tree indexes.
* **Detailed Code Walkthrough**:
  * Tables: `users`, `products`, `product_variants`, `product_images`, `carts`, `cart_items`, `orders`, `order_items`, `webhook_events`, `audit_logs`.
  * Public read policies for active catalog items; admin/service-role restricted policies for orders and audit logs.

### 4.2 `supabase/seed.sql`
* **File Path & Name**: `supabase/seed.sql`
* **Why This File Exists**: Populates the database with initial catalog products, variants, and image records during local migration or dashboard initialization.
* **What It Does**:
  * Inserts the 6 launch products, multiple sized variants with stock levels, and associated high-resolution imagery.
  * Uses canonical 36-character UUIDs for all primary keys (`products.id`, `product_variants.id`, `product_images.id`) and foreign key relationships (`product_id`), ensuring strict PostgreSQL `UUID` type compliance.

---

## 5. Backend API Service (`apps/api/`)

### 5.1 `apps/api/src/config/env.ts`
* **File Path & Name**: `apps/api/src/config/env.ts`
* **Why This File Exists**: Enforces fail-fast startup validation for all backend environment variables using Zod.
* **What It Does**:
  * Validates `PORT`, `NODE_ENV`, `CORS_ORIGIN`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and `RESEND_API_KEY`.
  * Provides safe fallback mock modes in local testing environments while enforcing strict credentials in production.

### 5.2 `apps/api/src/utils/logger.ts`
* **File Path & Name**: `apps/api/src/utils/logger.ts`
* **Why This File Exists**: Provides structured JSON logging via Pino with automated PII and credential sanitization (Security Control 54).
* **What It Does**:
  * Automatically masks credit card numbers, passwords, authorization headers, and session tokens from log output.

### 5.3 `apps/api/src/services/supabase.ts`
* **File Path & Name**: `apps/api/src/services/supabase.ts`
* **Why This File Exists**: Manages connections to Supabase PostgreSQL using the privileged service role key, with an in-memory repository fallback.
* **What It Does**:
  * Fetches catalog products and variants.
  * Executes atomic inventory reservation RPCs.
  * Records idempotency keys into `webhook_events`.

### 5.4 `apps/api/src/services/razorpay.ts`
* **File Path & Name**: `apps/api/src/services/razorpay.ts`
* **Why This File Exists**: Encapsulates Razorpay payment processing with strict Zero Client Trust pricing logic and constant-time HMAC-SHA256 signature verification.
* **What It Does**:
  * Creates Razorpay Orders via `razorpay.orders.create({ amount, currency: 'INR', receipt, notes })` by resolving canonical unit prices directly from the database in integer paise.
  * Verifies client payment signatures (`razorpay_order_id|razorpay_payment_id`) against `RAZORPAY_KEY_SECRET` using `crypto.timingSafeEqual` to thwart timing attacks.
  * Validates raw webhook signatures against `x-razorpay-signature` and `RAZORPAY_WEBHOOK_SECRET` using `crypto.timingSafeEqual`.

### 5.5 `apps/api/src/services/resend.ts`
* **File Path & Name**: `apps/api/src/services/resend.ts`
* **Why This File Exists**: Dispatches branded transactional order receipts and artisan notices via Resend.
* **What It Does**:
  * Formats HTML and plaintext order receipts detailing purchased items, artisan guild origin, and lead-time expectations.

### 5.6 `apps/api/src/middleware/security.ts`
* **File Path & Name**: `apps/api/src/middleware/security.ts`
* **Why This File Exists**: Enforces comprehensive HTTP security headers, CORS restrictions, rate limiting, and centralized error sanitization.
* **What It Does**:
  * Configures Helmet for CSP, HSTS, and frame denial.
  * Implements tiered rate limiters (100 req/15min general, 10 req/15min checkout).
  * Injects unique `X-Request-Id` headers into request contexts.
  * Sanitizes unhandled exceptions to prevent stack trace leakage.

### 5.7 `apps/api/src/modules/checkout/checkoutController.ts` & `checkoutRoutes.ts`
* **File Path & Name**: `apps/api/src/modules/checkout/checkoutController.ts`
* **Why This File Exists**: Handles Razorpay order creation (`POST /api/checkout/create-order`) and client signature verification (`POST /api/checkout/verify`).
* **What It Does**:
  * Validates payload using `createCheckoutSessionSchema`.
  * Calls `createRazorpayOrder` to generate a secure Razorpay order bound to internal order receipts.
  * Validates payment signatures with timingSafeEqual before updating orders to `paid`.

### 5.8 `apps/api/src/modules/webhooks/razorpayWebhook.ts`
* **File Path & Name**: `apps/api/src/modules/webhooks/razorpayWebhook.ts`
* **Why This File Exists**: Ingests asynchronous signed webhook notifications from Razorpay (`POST /api/webhooks/razorpay`).
* **What It Does**:
  * Verifies `x-razorpay-signature` against raw request bytes using constant-time comparison.
  * Enforces idempotency via `isWebhookProcessed` and `recordWebhookEvent`.
  * Decouples fulfillment: executes atomic stock decrements, updates order status to `paid`, and triggers Resend confirmation emails.

### 5.9 `apps/api/src/app.ts` & `apps/api/src/index.ts`
* **File Path & Name**: `apps/api/src/app.ts`
* **Why This File Exists**: Assembles the Express application pipeline, mounting middleware and route handlers in strict order.
* **What It Does**:
  * Mounts raw body parsing for `/api/webhooks/razorpay` strictly before JSON body parsers.
  * Mounts health check endpoints (`/health`) and domain route routers.

### 5.10 `apps/api/tests/security.test.ts`
* **File Path & Name**: `apps/api/tests/security.test.ts`
* **Why This File Exists**: Automated Vitest test suite executing 22 regression and penetration checks against the backend.
* **What It Does**:
  * Verifies security headers, CORS blocks, rate limiting, input validation rejections, webhook signature checks, and pricing integrity.

---

## 6. Frontend Storefront Application (`apps/web/`)

### 6.1 `apps/web/package.json`
* **File Path & Name**: `apps/web/package.json`
* **Why This File Exists**: Defines frontend runtime dependencies, TypeScript configurations, and build scripts for the Next.js 15 storefront.
* **What It Does**:
  * Integrates `@supabase/supabase-js` and `@supabase/ssr` for authenticated database querying, SSR session cookie handling, and real-time client state.
  * Configures Next.js 15, React 19, Tailwind CSS, Razorpay, Resend, and Lucide icons.
  * Ensures `npm run build` compiles `@bunlo/shared` (`npm run build --workspace=@bunlo/shared`) prior to `next build` for clean monorepo deployment on Vercel.

### 6.2 `apps/web/next.config.mjs`
* **File Path & Name**: `apps/web/next.config.mjs`
* **Why This File Exists**: Configures Next.js 15 compilation, image optimization hosts, and security response headers.
* **What It Does**:
  * Disables production browser source maps (Security Control 56).
  * Whitelists `images.unsplash.com` and `supabase.co` for Next/Image optimization.
  * Sets strict CSP, HSTS, frame denial, and Referrer-Policy headers.

### 6.2 `apps/web/app/globals.css`
* **File Path & Name**: `apps/web/app/globals.css`
* **Why This File Exists**: Global style definitions, CSS custom variables, typography tokens, and hardware-accelerated animation keyframes.
* **What It Does**:
  * Declares font variables for Plus Jakarta Sans and IBM Plex Mono.
  * Defines smooth custom scrollbar styles and fade-in keyframes.

### 6.3 `apps/web/hooks/useScrollProgress.ts`
* **File Path & Name**: `apps/web/hooks/useScrollProgress.ts`
* **Why This File Exists**: High-performance scroll tracking hook using `requestAnimationFrame` for locked 60fps execution.
* **What It Does**:
  * Calculates normalized scroll progress $p \in [0.0, 1.0]$ based on container geometry.

### 6.4 `apps/web/hooks/useToast.tsx` & `apps/web/components/Toast.tsx`
* **File Path & Name**: `apps/web/hooks/useToast.tsx`
* **Why This File Exists**: Provides application-wide toast notification context and rendering container.
* **What It Does**:
  * Dispatches white card toast notifications in the bottom-right corner that auto-dismiss after exactly 2.6 seconds.

### 6.5 `apps/web/hooks/useCart.tsx`
* **File Path & Name**: `apps/web/hooks/useCart.tsx`
* **Why This File Exists**: Client-side state manager for customer cart line items, subtotal calculations, and localStorage persistence.
* **What It Does**:
  * Supports adding items, incrementing/decrementing quantities, removing items, and triggering bag bounce animations.

### 6.6 `apps/web/components/Header.tsx`
* **File Path & Name**: `apps/web/components/Header.tsx`
* **Why This File Exists**: Fixed minimal top header navigation bar.
* **What It Does**:
  * Displays `B U N L O` wordmark (`letter-spacing: 0.28em`).
  * Renders shopping bag icon with live terracotta `#E84A27` badge counter in `IBM Plex Mono` that bounces upon cart additions.
  * Renders 3-line hamburger menu button.

### 6.7 `apps/web/components/NavigationOverlay.tsx`
* **File Path & Name**: `apps/web/components/NavigationOverlay.tsx`
* **Why This File Exists**: Full-screen modal navigation triggered by the hamburger button.
* **What It Does**:
  * Displays pure white canvas with circular close button (`✕`).
  * Features stacked lower-left navigation links with terracotta monospace numbering: `01 SHOP`, `02 OUR WOOL`, `03 CONTACT`.
  * Locks body scrolling and supports keyboard ESC dismissal.

### 6.8 `apps/web/components/HeroRadialDispersion.tsx`
* **File Path & Name**: `apps/web/components/HeroRadialDispersion.tsx`
* **Why This File Exists**: The signature visual centerpiece of BUNLO, implementing scroll-driven radial dispersion physics.
* **What It Does**:
  * Sticky 100vh viewport inside a 215vh scroll wrapper.
  * Disperses 12 perimeter photographs outward along vectors ($dx_i, dy_i$), scaling $1.0 \to 1.18$, blurring $0\text{px} \to 22\text{px}$, and fading out.
  * Centerpiece headline `COLORFUL ALPACA KNITWEAR` remains sharp on pure white while subtitle and `SHOP THE COLLECTION` CTA button fade early ($p \le 0.40$).

### 6.9 `apps/web/components/CollectionGrid.tsx`
* **File Path & Name**: `apps/web/components/CollectionGrid.tsx`
* **Why This File Exists**: 3-column editorial catalog grid (`#shop`).
* **What It Does**:
  * Eyebrow `THE COLLECTION` and headline `KNITWEAR IN FULL COLOR`.
  * Renders 4:5 portrait aspect ratio cards with smooth hover zoom (`scale(1.035)`).
  * Displays uppercase product title, monospace price, and action labels.

### 6.10 `apps/web/components/ProductDetailModal.tsx`
* **File Path & Name**: `apps/web/components/ProductDetailModal.tsx`
* **Why This File Exists**: Dedicated Product Detail Page (PDP) view.
* **What It Does**:
  * Two-column split: large 4:5 image gallery with thumbnails on the left; title, monospace price, description, craft specs, size selector pills, and quantity stepper on the right.
  * Full-width black pill `ADD TO CART` button with price preview, triggering cart addition and 2.6s toast notification.

### 6.11 `apps/web/components/CartDrawer.tsx`
* **File Path & Name**: `apps/web/components/CartDrawer.tsx`
* **Why This File Exists**: 420px slide-out cart drawer from the right.
* **What It Does**:
  * Backdrop scrim dimmer (`rgba(17, 17, 17, 0.35)`).
  * Empty state with exploration CTA; populated state with item thumbnails, steppers, remove buttons, and subtotal.
  * `CHECKOUT WITH RAZORPAY` button initiating server order creation (`/api/checkout/create-order`), loading `https://checkout.razorpay.com/v1/checkout.js`, and launching the Razorpay Standard Checkout modal with UPI QR/Intent, cards, and netbanking.
  * Verifies payment signatures with the backend (`POST /api/checkout/verify`).

### 6.12 `apps/web/components/OurWoolSection.tsx`
* **File Path & Name**: `apps/web/components/OurWoolSection.tsx`
* **Why This File Exists**: Brand manifesto and provenance storytelling section (`#wool`).
* **What It Does**:
  * Asymmetric two-column editorial layout detailing Highland ethics, botanical pigments, and generational craft with terracotta numbered blocks `01`, `02`, `03`.

### 6.13 `apps/web/components/Footer.tsx`
* **File Path & Name**: `apps/web/components/Footer.tsx`
* **Why This File Exists**: Editorial footer and giant cropped watermark (`#contact`).
* **What It Does**:
  * 3-column footer with newsletter dispatch signup, exploration links, atelier contact details, and a massive edge-to-edge light-gray `B U N L O` watermark.

### 6.14 `apps/web/app/layout.tsx` & `apps/web/app/page.tsx`
* **File Path & Name**: `apps/web/app/layout.tsx` & `apps/web/app/page.tsx`
* **Why This File Exists**: Next.js 15 root layout and page orchestrator.
* **What It Does**:
  * Injects Plus Jakarta Sans and IBM Plex Mono Google fonts.
  * Wraps application with `ToastProvider` and `CartProvider`.
  * In `page.tsx`, coordinates all components, drawer states, and manages payment confirmation feedback.

### 6.15 `apps/web/public/images/tuto.jpeg`
* **File Path & Name**: `apps/web/public/images/tuto.jpeg`
* **Why This File Exists**: Serves the custom local product photography for the hand-crocheted charcoal rose tote bag displayed in the hero dispersion perimeter (`hero-8`).
* **What It Does**:
  * Served statically by Next.js at `/images/tuto.jpeg`, matching `img-src 'self'` CSP rules without requiring external CDN allowlist entries.

---

## 7. Unified Vercel Full-Stack Architecture, Serverless Route Handlers & Security Controls

### 7.1 `apps/web/lib/server/env.ts`
* **File Path & Name**: `apps/web/lib/server/env.ts`
* **Why This File Exists**: Enforces server-only environment variable parsing and validation using Zod.
* **What It Does**:
  * Employs `import 'server-only'` so any accidental import into client components results in an immediate compile-time error.
  * Validates server secrets: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `RESEND_API_KEY`, and `EMAIL_FROM_ADDRESS`.
  * Exports strongly typed `serverEnv`.

### 7.2 `apps/web/lib/server/supabase.ts`
* **File Path & Name**: `apps/web/lib/server/supabase.ts`
* **Why This File Exists**: Serverless database service encapsulating catalog data, atomic inventory reservation, order records, and webhook event tracking.
* **What It Does**:
  * Employs `import 'server-only'`.
  * Connects over HTTPS and transaction pooling to prevent connection exhaustion under high serverless concurrency.
  * Exposes `getProducts(category, limit, offset)` and `getProductBySlug(slug)`.
  * Executes atomic inventory reservation via Postgres RPC `reserve_variant_inventory`.
  * Persists pending orders (`createOrder`) and updates paid transactions (`updateOrderPayment`).
  * Enforces idempotency via `recordWebhookEvent` to thwart duplicate webhook processing.
  * Includes robust in-memory mock repository fallback for local testing without external credentials.

### 7.3 `apps/web/lib/server/razorpay.ts`
* **File Path & Name**: `apps/web/lib/server/razorpay.ts`
* **Why This File Exists**: Server-side Razorpay payment gateway integration with timing-safe signature verification.
* **What It Does**:
  * Employs `import 'server-only'`.
  * Initializes the official Razorpay SDK with `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
  * Creates orders via `razorpay.orders.create({ amount, currency: 'INR', receipt, notes })`.
  * Implements `verifyPaymentSignature`: Computes HMAC-SHA256 of `razorpay_order_id + "|" + razorpay_payment_id` against `RAZORPAY_KEY_SECRET` and performs constant-time verification using `crypto.timingSafeEqual`.
  * Implements `verifyWebhookSignature`: Computes HMAC-SHA256 of the raw unparsed request body against `RAZORPAY_WEBHOOK_SECRET` and verifies with `crypto.timingSafeEqual`.

### 7.4 `apps/web/lib/server/resend.ts`
* **File Path & Name**: `apps/web/lib/server/resend.ts`
* **Why This File Exists**: Transactional email dispatch service for order receipts and artisan notices.
* **What It Does**:
  * Employs `import 'server-only'`.
  * Integrates with the official Resend SDK using `serverEnv.RESEND_API_KEY`.
  * Dispatches formatted order confirmation emails (`sendOrderConfirmation`) with order numbers, rupee/dollar totals, item details, and wool care advice.
  * Includes an in-memory test fallback when live Resend credentials are not provisioned.

### 7.5 `apps/web/lib/server/rateLimit.ts`
* **File Path & Name**: `apps/web/lib/server/rateLimit.ts`
* **Why This File Exists**: Serverless-compatible sliding window rate limiter.
* **What It Does**:
  * Employs `import 'server-only'`.
  * Tracks request frequencies per client IP with configurable limits and window durations.
  * Auto-cleans expired records to prevent memory leaks across serverless function lifetimes.
  * Returns `RateLimitResult` with remaining tokens and epoch reset timestamps for HTTP headers.

### 7.6 `apps/web/middleware.ts`
* **File Path & Name**: `apps/web/middleware.ts`
* **Why This File Exists**: Next.js Edge Middleware enforcing 66-point security headers and correlation tracking.
* **What It Does**:
  * Generates and injects a cryptographic UUID correlation `X-Request-Id` on all incoming and outgoing requests.
  * Enforces strict Content-Security-Policy (CSP) allowing Razorpay Standard Checkout (`https://checkout.razorpay.com`), Unsplash CDN assets, Google Fonts, and `frame-ancestors 'none'`.
  * Injects `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` (HSTS).
  * Injects `X-Frame-Options: DENY` (clickjacking defense).
  * Injects `X-Content-Type-Options: nosniff` (MIME confusion protection).
  * Injects `Referrer-Policy: strict-origin-when-cross-origin`.
  * Injects `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(self "https://checkout.razorpay.com")`.

### 7.7 `apps/web/app/api/health/route.ts`
* **File Path & Name**: `apps/web/app/api/health/route.ts`
* **Why This File Exists**: High-availability healthcheck endpoint.
* **What It Does**:
  * Responds with HTTP 200 OK, service identifier (`bunlo-storefront-api`), platform (`vercel-serverless`), and ISO timestamp.

### 7.8 `apps/web/app/api/products/route.ts`
* **File Path & Name**: `apps/web/app/api/products/route.ts`
* **Why This File Exists**: Public catalog query Route Handler.
* **What It Does**:
  * Parses and validates `category`, `limit`, and `offset` query parameters against `productQuerySchema`.
  * Queries database via `serverDb.getProducts` and returns active products with variants and imagery.
  * Injects caching headers (`s-maxage=60, stale-while-revalidate=300`).

### 7.9 `apps/web/app/api/products/[slug]/route.ts`
* **File Path & Name**: `apps/web/app/api/products/[slug]/route.ts`
* **Why This File Exists**: Single-product lookup Route Handler.
* **What It Does**:
  * Resolves route params asynchronously (`await params`).
  * Fetches product by slug via `serverDb.getProductBySlug`.
  * Returns 200 with product data or 404 with structured error payload.

### 7.10 `apps/web/app/api/checkout/create-order/route.ts`
* **File Path & Name**: `apps/web/app/api/checkout/create-order/route.ts`
* **Why This File Exists**: Canonical pricing authority and Razorpay order creation endpoint.
* **What It Does**:
  * Enforces rate limiting (`checkRateLimit`) against brute-force order generation.
  * Validates request body with `createRazorpayOrderSchema`.
  * Strictly adheres to Zero Client Trust: ignores any client-supplied prices; resolves canonical unit prices from Supabase in integer paise.
  * Atomically reserves inventory (`serverDb.reserveInventory`).
  * Calls `serverRazorpay.createOrder` to initiate an order with Razorpay.
  * Inserts order record into Supabase with status `'pending'`.
  * Returns HTTP 201 with `orderId`, `orderNumber`, `razorpayOrderId`, `amount`, `currency`, and `keyId`.

### 7.11 `apps/web/app/api/checkout/verify/route.ts`
* **File Path & Name**: `apps/web/app/api/checkout/verify/route.ts`
* **Why This File Exists**: Synchronous client payment verification Route Handler.
* **What It Does**:
  * Validates `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }` against `verifyPaymentSchema`.
  * Computes expected HMAC-SHA256 signature and performs constant-time comparison via `crypto.timingSafeEqual`.
  * Updates order status in Supabase to `'paid'` with `paid_at` timestamp.
  * Dispatches transactional confirmation email via `serverEmail.sendOrderConfirmation`.
  * Returns 200 OK on success or 400 on signature forgery.

### 7.12 `apps/web/app/api/webhooks/razorpay/route.ts`
* **File Path & Name**: `apps/web/app/api/webhooks/razorpay/route.ts`
* **Why This File Exists**: Asynchronous signed Razorpay webhook ingestion Route Handler.
* **What It Does**:
  * Extracts raw body stream using `await request.text()` and checks `x-razorpay-signature`.
  * Performs constant-time cryptographic verification with `serverRazorpay.verifyWebhookSignature`.
  * Implements replay attack defense: records event into `webhook_events` table; duplicate events return `200 OK` `{ received: true, status: 'already_processed' }`.
  * On `order.paid` or `payment.captured`, reconciles order payment state in Supabase and triggers Resend confirmation email.

### 7.13 `apps/web/tests/routeHandlers.test.ts`
* **File Path & Name**: `apps/web/tests/routeHandlers.test.ts`
* **Why This File Exists**: Automated Vitest test suite covering all Next.js App Router Route Handlers and security controls.
* **What It Does**:
  * 14 comprehensive tests verifying healthcheck, catalog query filtering, slug lookups, zero-client-trust price enforcement, inventory reservation, timingSafeEqual signature verification, webhook idempotency, and edge security headers.
