# BUNLO (बुन लो) — Product Requirements Document (PRD)

---

## 1. Executive Summary & Brand Vision

### 1.1 Brand Identity & Name
**BUNLO (बुन लो)** translates from Hindi to *"Knit it"* or *"Weave it."* It represents an artisanal revolution in modern winterwear—a bridge between remote Himalayan and Andean hand-spinning communities and global consumers seeking authentic, heirloom-grade knitwear with joyful, expressive color palettes.

### 1.2 Vision Statement
To establish BUNLO as the premier digital home for hand-knitted luxury, celebrating the physical irregularities, tactile warmth, and human stories of artisan craft through an editorial web experience that feels as considered and bespoke as the garments themselves.

### 1.3 Key Problem Statements & Solutions
* **The "Fast-Fashion Knitwear" Problem**: Mass-manufactured acrylic and petroleum-based knits pills quickly, pollutes ecosystems, and strips garments of emotional value.
  * *BUNLO Solution*: 100% natural, traceable virgin wool, baby alpaca, and merino fibers hand-spun and hand-knitted by skilled women-led artisan collectives.
* **The "Generic E-Commerce Slop" Problem**: Modern Shopify templates feel identical, sterile, and uninspired with predictable grid layouts and clunky popups.
  * *BUNLO Solution*: A bespoke, highly kinetic editorial digital presence featuring custom scroll-driven radial blur dispersion physics, a 420px slide-out micro-cart, and refined micro-interactions inspired by luxury editorial design.

---

## 2. Target User Personas

### Persona A: "The Ethical Luxury Connoisseur" (Primary Consumer)
* **Demographics**: Age 28–45, urban professional, disposable income, design-conscious.
* **Behavior**: Values slow fashion, capsule wardrobes, and provenance over fast trends. Seeks statement pieces with rich backstories that evoke warmth and joy.
* **Needs**: High-resolution garment details (texture, weave structure, fringe), clear yarn composition transparency, sizing accuracy, frictionless checkout.
* **Pain Points**: Fear of itchy wool, disappointment with machine-knit lookalikes, confusing return policies on expensive handmade garments.

### Persona B: "The Thoughtful Gifter & Collector" (Secondary Consumer)
* **Demographics**: Age 22–38, culture lover, aesthetic enthusiast.
* **Behavior**: Buys distinctive gifts (crochet fruit charms, heirloom mufflers) for holidays and birthdays. Enjoys expressive novelty accessories with personality.
* **Needs**: Accessible entry-level price points ($25–$65 for charms/gloves), gift-ready packaging indicators, quick shipping visibility.
* **Pain Points**: Long unexpected shipping delays, lack of gifting note support, difficult mobile checkout.

### Persona C: "The Artisan Operations Lead" (Internal Admin)
* **Demographics**: BUNLO production and fulfillment operations manager.
* **Behavior**: Coordinates order batches, monitors finished ready-to-ship stock vs. made-to-order queues, updates lead times.
* **Needs**: Real-time order inventory sync, automated customer notifications via Resend, secure administrative role-based access.
* **Pain Points**: Overselling inventory, race conditions during high-traffic drops, manual tracking errors.

---

## 3. Product Catalog Structure & Taxonomy

BUNLO's catalog is divided into two operational models:
1. **Ready-to-Ship (RTS)**: Finite batch inventory in fulfillment centers, ships within 24–48 hours.
2. **Made-to-Order (MTO)**: Artisan pieces hand-crafted upon order placement with estimated lead times (7–14 business days).

```
BUNLO Catalog
├── Sweaters & Cardigans (Sized: S, M, L, XL | Wool / Alpaca) [RTS & MTO]
│   ├── Pullover Sweaters (Chunky cable-knit, colorblock motifs)
│   ├── Buttoned Cardigans (Hand-carved horn or horn-effect buttons)
│   └── Cropped Vests (Joyous folk patterns)
├── Shawls & Wraps (One Size | Merino / Cashmere / Alpaca) [RTS & MTO]
│   ├── Heritage Reversible Shawls (Tasseled borders)
│   └── Meditation Wraps (Undyed natural fleece)
├── Mufflers & Scarves (One Size | Extra-fine Merino / Alpaca) [RTS]
│   ├── Chunky Ribbed Mufflers (220cm length)
│   └── Colorblock Skinny Scarves
├── Handwear & Mittens (Sized: S/M, L/XL | Fleece-lined Wool) [RTS]
│   ├── Convertible Fingerless Mittens
│   └── Traditional Nordic/Andean Pattern Gloves
└── Collectible Crochet Charms & Keychains (One Size) [RTS]
    ├── Botanical Charms (Strawberries, Cherries, Acorns)
    └── Whimsical Figurines (Alpaca, Mountain Sun, Cloud)
```

### 3.1 Data Attributes per Product
* **Identification**: `id` (UUIDv7), `slug` (URL-friendly string), `title`, `subtitle`, `sku_prefix`.
* **Classification**: `category` (`sweaters` | `shawls` | `mufflers` | `gloves` | `charms`), `tags` (`bestseller`, `new_arrival`, `artisan_heirloom`).
* **Pricing**: `base_price` (stored in integer paise / INR, e.g. 340000 paise = ₹3,400), `currency` (`INR` default).
* **Fulfillment Type**: `is_made_to_order` (boolean), `lead_time_days` (integer, e.g. 10).
* **Storytelling & Care**: `origin_region` (e.g., "Cusco, Peru" or "Kullu, Himachal"), `artisan_group`, `fiber_composition`, `care_instructions`.
* **Variants**: Array of sizes (`S`, `M`, `L`, `XL` or `One Size`), colors, stock quantities, and price offsets.
* **Media Assets**: 4:5 portrait high-resolution photography with responsive WebP/AVIF renditions.

---

## 4. Detailed User Journeys & Screen Specifications

```mermaid
journey
    title Customer Shopping & Checkout Journey
    section Discovery & Inspiration
      Visit Homepage & view Radial Hero Dispersion: 5: Customer
      Explore Full-screen Menu (01 Shop, 02 Wool, 03 Contact): 5: Customer
      Browse 3-Column Collection Grid: 5: Customer
    section Evaluation & Selection
      Click Product Card to open dedicated PDP View: 5: Customer
      Select Size & Quantity Stepper: 5: Customer
      Click ADD TO CART & verify Toast Notification: 5: Customer
    section Cart & Checkout
      Open 420px Right Cart Drawer: 5: Customer
      Verify Item Subtotal and Shipping: 5: Customer
      Click CHECKOUT -> Trigger Razorpay Modal (UPI / QR / Cards / Netbanking): 5: Customer
    section Payment & Fulfillment
      Complete Payment on Razorpay modal: 5: Customer
      Backend verifies HMAC-SHA256 signature with timingSafeEqual: 5: System
      Razorpay signed webhook updates Supabase: 5: System
      Resend sends branded order confirmation email: 5: System
      Display order success toast / confirmation state: 5: Customer
```

### 4.1 Screen 1: The Sticky Radial Blur Dispersion Hero
* **Viewport**: 100vh sticky frame anchored inside a `215vh` scroll wrapper.
* **Centerpiece Typography**:
  * Eyebrow / Main Headline: `COLORFUL ALPACA KNITWEAR` (or `BUNLO KNITWEAR`) in bold uppercase Plus Jakarta Sans.
  * Hairline horizontal divider line (`#111111`, 1px height, 80px width).
  * Subtitle: `HAND-KNIT SWEATERS, CARDIGANS & ACCESSORIES IN JOYOUS PATTERNS`.
  * Pill Button CTA: **`SHOP THE COLLECTION`** with 1px solid `#111111` border, smooth inverted black fill on hover.
* **12 Perimeter Photographs**:
  * 12 frameless portrait images showcasing sweaters, skeins of spun yarn, wooden crochet hooks, and alpaca fleece situated along an elliptical perimeter.
  * **Dynamic Scroll Behavior**:
    * As scroll progresses from $0.0 \to 1.0$:
    * Perimeter photos radially disperse outward away from the center along vector directions $(dx, dy)$.
    * Photos scale up smoothly from $1.0 \to 1.18$.
    * Gaussian blur increases from $0\text{px} \to 22\text{px}$.
    * Photos fade out ($1.0 \to 0.0$) between scroll progress $0.2 \to 0.95$.
    * The subtitle and CTA button fade early ($0.0 \to 0.4$), leaving the sharp centerpiece title floating in pure white `#FFFFFF` before unlocking standard page scroll into `#shop`.
    * Upward scrolling smoothly reverses the physics back to the rest position.

### 4.2 Screen 2: Fixed Header & Full-Screen Navigation Overlay
* **Header Components**:
  * Left: `B U N L O` wordmark (`letter-spacing: 0.28em`, uppercase, links to `#top`).
  * Right: Shopping bag icon with live terracotta count badge (`#E84A27`, IBM Plex Mono font) + 3-bar hamburger icon (`☰`).
* **Overlay Trigger (`☰`)**:
  * Clicking `☰` locks body scroll and fades in a pure white `#FFFFFF` full-screen canvas.
  * Top-right: Circular gray close button (`✕`, `#F2F2F2` background, smooth hover scale).
  * Bottom-left: Stacked navigation items with monospace numbered indexes:
    * `01 SHOP` (smooth scroll to `#shop` + closes overlay)
    * `02 OUR WOOL` (smooth scroll to `#wool` + closes overlay)
    * `03 CONTACT` (smooth scroll to `#contact` + closes overlay)
  * Keyboard support: `Escape` key closes overlay; focus is trapped within the open menu.

### 4.3 Screen 3: The Collection Grid (`#shop`)
* **Header**: Small uppercase eyebrow `THE COLLECTION`, bold headline `KNITWEAR IN FULL COLOR`.
* **Grid Layout**: 3-column staggered editorial layout with generous vertical rhythm (64px row gaps).
* **Product Card Anatomy**:
  * 4:5 portrait image container with `overflow: hidden`.
  * Subtle hover zoom on image (`scale(1.035)`, transition: 400ms cubic-bezier).
  * Direct typography below card:
    * Left: Uppercase product title (`Plus Jakarta Sans`, 14px, font-weight 600).
    * Right: Price in monospace (`IBM Plex Mono`, 14px, e.g. `₹3,400`).
    * Subtext: Secondary action label (`SELECT SIZE` for sweaters/gloves or `QUICK ADD` for charms).
  * Entire card is clickable and routes to the dedicated Product Detail Page (PDP).

### 4.4 Screen 4: Dedicated Product Detail Page (PDP View)
* **Top Bar**: Minimal link `← BACK TO SHOP` (restores scroll position in collection).
* **Two-Column Split Layout**:
  * **Left Column (Gallery)**:
    * Large 4:5 portrait primary hero image with zoom capability.
    * Thumbnails of weave close-ups, styled editorial shots, and artisan card.
  * **Right Column (Product Engine)**:
    * Category eyebrow: e.g. `HAND-KNIT SWEATERS • ANDEAN & HIMALAYAN HIGHLANDS`.
    * Title: Large uppercase title (`Plus Jakarta Sans`, 32px, bold).
    * Price: High-contrast `IBM Plex Mono` display (`₹3,400`).
    * Editorial Description: Story of the piece, hours of hand-knitting required, fiber softness grade.
    * Size Selector (if applicable): Segmented pill selector (`S`, `M`, `L`, `XL`) with active border `#111111` and inactive `#E5E5E5`.
    * Quantity Selector: Bordered stepper `[ - | 1 | + ]` enforcing minimum 1 and maximum available inventory.
    * CTA: Full-width black pill button **`ADD TO CART`** (`#111111`, `#FFFFFF` text, 52px height).
    * Secondary details accordion: Fiber & Care, Shipping & Made-to-Order Timelines, Artisan Story.
* **Toast Notification**:
  * Clicking `ADD TO CART` increments cart state, updates the header bag badge, and displays a bottom-right white card toast (`Added to cart • [Item Name]`) that slides up with a subtle drop shadow and auto-dismisses after 2.6 seconds.

### 4.5 Screen 5: Slide-Out Right Cart Drawer (`YOUR CART`)
* **Trigger**: Clicking header shopping bag icon or clicking `ADD TO CART` when drawer auto-open is enabled.
* **Dimensions & Physics**: `420px` width on desktop, 100vw on mobile; slides in from right (`transform: translateX(0)`) over semi-transparent backdrop (`rgba(17, 17, 17, 0.32)`).
* **Empty State**:
  * Centered minimal bag icon.
  * Headline: `YOUR CART IS EMPTY`.
  * Subtitle: `Add something colorful to it.`
  * CTA: `BROWSE KNITWEAR` (closes drawer, navigates to `#shop`).
* **Populated State**:
  * Header: `YOUR CART ([Count])` + close button (`✕`).
  * Scrollable Line Items List:
    * 64x80px thumbnail.
    * Title, selected size/variant pill, unit price.
    * Compact quantity stepper `[ - | qty | + ]`.
    * Minimal underline `REMOVE` link.
  * Sticky Footer:
    * Subtotal line item in `IBM Plex Mono` (e.g. `₹3,400`).
    * Shipping notice (`Free carbon-neutral delivery across India`).
    * Full-width black pill button **`CHECKOUT WITH RAZORPAY`**.
    * Clicking checkout invokes `POST /api/checkout/create-order` on the Railway backend, loads `https://checkout.razorpay.com/v1/checkout.js`, and opens the Razorpay Standard Checkout modal with UPI (QR + Intent), Cards, and Netbanking.
    * On successful payment, client posts `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }` to `POST /api/checkout/verify` for timing-safe HMAC-SHA256 verification.

### 4.6 Screen 6: "OUR WOOL" Story Section (`#wool`)
* **Asymmetric Editorial Layout**:
  * Left Side: Uppercase eyebrow `OUR WOOL` + monumental bold headline `HAND-KNIT IN THE ANDES. WORN EVERYWHERE.`.
  * Right Side: Multi-paragraph brand manifesto explaining ethical shearing, low-impact botanical dyes, fair wages, and artisan cooperatives.
  * Three hairline bordered feature blocks:
    * `01` (Terracotta `#E84A27` index) — `100% Traceable Fiber`: Pure baby alpaca and certified organic merino.
    * `02` (Terracotta `#E84A27` index) — `Living Wage Cooperative`: Directly supporting indigenous female master knitters.
    * `03` (Terracotta `#E84A27` index) — `Zero Synthetic Blends`: Completely biodegradable, non-microplastic garments.

### 4.7 Screen 7: Editorial Footer & Giant Cropped Watermark (`#contact`)
* **3-Column Editorial Grid**:
  * Column 1: `BUNLO` summary, artisan ethics manifesto, newsletter signup with minimal underlined input.
  * Column 2: `EXPLORE` links (`Shop Collection`, `Our Wool`, `Care Guide`, `Stockists`).
  * Column 3: `CONTACT` details (`hello@bunlo.com`, `Press & Wholesale`, Instagram, Pinterest).
* **Monumental Watermark**:
  * Gigantic edge-to-edge light-gray (`#EFEFEF`) cropped typography spelling **`B U N L O`**, visually anchoring the bottom of the page before the copyright hairline divider.

---

## 5. Non-Functional Requirements (NFRs)

### 5.1 Performance & Core Web Vitals
* **Largest Contentful Paint (LCP)**: $\le 1.2\text{s}$ on 4G network.
* **Cumulative Layout Shift (CLS)**: $\le 0.02$ (all image containers must enforce intrinsic aspect ratios).
* **First Input Delay (FID) / Interaction to Next Paint (INP)**: $\le 50\text{ms}$.
* **Animation Framerate**: 60fps locked scroll dispersion animation without main thread jank.

### 5.2 Accessibility & Usability (WCAG 2.1 AA)
* **Color Contrast**: All text elements meet minimum 4.5:1 contrast against `#FFFFFF` (Charcoal `#111111` provides 16.5:1).
* **Keyboard Navigation**: Full tab index traversal across all interactive components; visible high-contrast focus rings (`outline: 2px solid #E84A27`).
* **ARIA Semantics**: `role="dialog"` and `aria-modal="true"` on Cart Drawer and Full-screen Menu; `aria-live="polite"` on cart toast notifications.

### 5.3 Reliability, Scalability & Disaster Recovery
* **Availability**: 99.9% uptime SLA powered by Vercel Edge Network and Railway container auto-restart.
* **Data Integrity**: Database transactions ensure inventory counts cannot decrement below zero or race under simultaneous checkout attempts.
* **Backups**: Daily automated PostgreSQL snapshots on Supabase with 7-day point-in-time recovery (PITR).

---

## 6. Observability & Telemetry Framework

### 6.1 Sentry (Error & Performance Tracing)
* **Frontend**: Tracks unhandled React render exceptions, failed API calls, and Web Vitals metrics.
* **Backend**: Captures unhandled Express route errors, Razorpay webhook signature verification failures, and Resend delivery timeouts.
* **Alerting**: Real-time Slack / Email alerts for 5xx error spikes or critical payment failures.

### 6.2 OpenReplay (Privacy-First Session Replay)
* **Session Tracking**: Diagnostic playback of customer friction points, failed checkouts, and layout bugs.
* **Privacy Enforcement**: `maskAllInputs: true` ensures all credit card fields, passwords, names, and emails are redacted before recording packets leave the browser.
