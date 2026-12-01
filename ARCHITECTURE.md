# BUNLO (बुन लो) — System Architecture & Data Specification

---

## 1. System Overview & Architectural Paradigm

BUNLO is architected as a **unified full-stack, zero-client-trust commerce platform on Vercel**. The user-facing storefront and transactional commerce API operate under a single Next.js 15 App Router architecture with serverless Route Handlers (`app/api/*`), combining edge page rendering with financial-grade cryptographic verification, atomic Postgres inventory locking, and zero-client-trust pricing.

```mermaid
flowchart LR
    subgraph Vercel ["Unified Full-Stack Deployment (Vercel)"]
        NextWeb["Next.js 15 App Router (SSR, RSC, Static Assets)"]
        EdgeMW["Edge Security Middleware (middleware.ts, CSP, HSTS)"]
        RouteHandlers["Serverless Route Handlers (app/api/*)"]
        ServerCore["Server-Only Core (lib/server/*, server-only)"]
    end

    subgraph Supabase ["Data Tier (Supabase)"]
        PostgresDB[("PostgreSQL Database (RLS Enabled on All Tables)")]
        StorageBucket["Supabase Storage (Product Assets, Signed URLs)"]
        AuthEngine["Supabase Auth (JWT, Refresh Tokens, MFA)"]
    end

    subgraph ThirdParty ["External Cloud Ecosystem"]
        RazorpayAPI["Razorpay API and Webhooks"]
        ResendAPI["Resend Email API"]
        SentryCloud["Sentry Error Hub"]
        OpenReplayHub["OpenReplay Stream"]
    end

    NextWeb --> EdgeMW
    EdgeMW --> RouteHandlers
    RouteHandlers --> ServerCore
    ServerCore --> PostgresDB
    ServerCore --> AuthEngine
    ServerCore --> StorageBucket
    ServerCore --> RazorpayAPI
    ServerCore --> ResendAPI
    RazorpayAPI --> RouteHandlers
    NextWeb -.-> SentryCloud
    RouteHandlers -.-> SentryCloud
    NextWeb -.-> OpenReplayHub
```

---

## 2. Component Tier Responsibilities

### 2.1 Storefront & Presentation Tier: Next.js 15 on Vercel
* **Rendering Strategy**:
  * Homepage & Collection Grid: Incremental Static Regeneration (ISR) / Static Site Generation (SSG) with revalidation tags.
  * Product Detail Pages (PDP): Static generation for catalog items + client hydration for real-time stock checks.
  * Cart & Checkout Trigger: Pure client-side island communicating via Next.js Route Handlers (`/api/checkout/*`), dynamically mounting the Razorpay Checkout SDK (`https://checkout.razorpay.com/v1/checkout.js`).
* **Security & Performance Perimeter**:
  * Strips all internal stack traces.
  * Disables public production browser source maps (`productionBrowserSourceMaps: false`).
  * Enforces strict HTTP security headers via `middleware.ts` (`Content-Security-Policy`, `HSTS`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`, `X-Request-Id`).

### 2.2 Commerce Core: Next.js App Router Route Handlers (`app/api/*`) on Vercel Serverless
* **Responsibilities**:
  * Canonical pricing authority: Resolves true prices from Supabase (in integer paise / INR); strictly ignores any prices sent by client browser (`Zero Client Trust`).
  * Razorpay Order creation (`POST /api/checkout/create-order` via `razorpay.orders.create`) strictly binding payments to unique internal order receipt numbers.
  * Client payment signature verification (`POST /api/checkout/verify`) using HMAC-SHA256 and constant-time comparisons (`crypto.timingSafeEqual`).
  * Razorpay Webhook processing (`POST /api/webhooks/razorpay`) with raw unparsed body signature verification (`await request.text()`) against `x-razorpay-signature`.
  * Atomic inventory reservation and decrementing using Postgres row-level locks / RPC (`reserve_variant_inventory`).
  * Transactional email orchestration via Resend (`serverEmail.sendOrderConfirmation`).
  * Enforced server isolation via `import 'server-only'` guaranteeing that `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, and `RESEND_API_KEY` are never bundled into client JavaScript.
  * Database connection pooling over HTTPS / Supabase Transaction Pooler (port 6543) preventing serverless connection exhaustion.

### 2.3 Data & Security Tier: Supabase PostgreSQL
* **Primary Key Standard**: `UUIDv7` across all tables for time-ordered index efficiency without sequential enumeration risk.
* **Access Control**: **100% Row Level Security (RLS)** active across every table in `public`.
* **Storage**: Private buckets by default; public read-only bucket for optimized WebP product photography.

---

## 3. Entity-Relationship (ER) Diagram & Data Models

```mermaid
erDiagram
    users ||--o{ orders : "places"
    users ||--o{ carts : "owns"
    users ||--o{ audit_logs : "triggers"
    
    products ||--|{ product_variants : "has"
    products ||--o{ product_images : "displays"
    
    carts ||--o{ cart_items : "contains"
    product_variants ||--o{ cart_items : "referenced_by"
    
    orders ||--|{ order_items : "contains"
    product_variants ||--o{ order_items : "ordered_in"
    
    orders ||--o{ webhook_events : "associated_with"

    users {
        uuid id PK
        uuid auth_user_id UK
        string email UK
        string full_name
        string role "customer, admin"
        timestamp created_at
        timestamp updated_at
    }

    products {
        uuid id PK
        string slug UK
        string title
        string subtitle
        text description
        string category "sweaters, shawls, mufflers, gloves, charms"
        integer base_price_cents
        boolean is_made_to_order
        integer lead_time_days
        boolean is_active
        jsonb metadata
        timestamp created_at
        timestamp updated_at
    }

    product_variants {
        uuid id PK
        uuid product_id FK
        string sku UK
        string title
        string size "S, M, L, XL, One Size"
        string color
        integer price_adjustment_cents
        integer inventory_count
        boolean is_available
        timestamp created_at
        timestamp updated_at
    }

    product_images {
        uuid id PK
        uuid product_id FK
        string image_url
        string alt_text
        integer display_order
        boolean is_primary
    }

    carts {
        uuid id PK
        uuid user_id FK "nullable for guests"
        string session_token UK
        timestamp expires_at
        timestamp created_at
        timestamp updated_at
    }

    cart_items {
        uuid id PK
        uuid cart_id FK
        uuid variant_id FK
        integer quantity
        timestamp created_at
        timestamp updated_at
    }

    orders {
        uuid id PK
        string order_number UK
        uuid user_id FK "nullable for guests"
        string customer_email
        string customer_phone
        jsonb shipping_address
        jsonb billing_address
        string status "pending, paid, processing, shipped, delivered, cancelled"
        integer subtotal_cents
        integer shipping_cents
        integer tax_cents
        integer total_cents
        string currency
        string razorpay_order_id UK
        string razorpay_payment_id UK
        string razorpay_signature
        timestamp paid_at
        timestamp created_at
        timestamp updated_at
    }

    order_items {
        uuid id PK
        uuid order_id FK
        uuid variant_id FK
        string product_title
        string variant_title
        string sku
        integer unit_price_cents
        integer quantity
        integer total_price_cents
    }

    webhook_events {
        uuid id PK
        string event_id UK
        string event_type
        jsonb payload
        string status "processing, succeeded, failed"
        text error_message
        timestamp processed_at
    }

    audit_logs {
        uuid id PK
        uuid actor_id
        string actor_role
        string action
        string entity_type
        uuid entity_id
        jsonb old_values
        jsonb new_values
        string ip_address
        string user_agent
        timestamp created_at
    }
```

---

## 4. Database Schema DDL & Row Level Security (RLS)

### 4.1 SQL Table Definitions (Excerpt)

```sql
-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Products Table
CREATE TABLE public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    subtitle TEXT,
    description TEXT,
    category TEXT NOT NULL CHECK (category IN ('sweaters', 'shawls', 'mufflers', 'gloves', 'charms')),
    base_price_cents INTEGER NOT NULL CHECK (base_price_cents >= 0),
    is_made_to_order BOOLEAN NOT NULL DEFAULT false,
    lead_time_days INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Product Variants Table
CREATE TABLE public.product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    sku TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    size TEXT NOT NULL,
    color TEXT,
    price_adjustment_cents INTEGER NOT NULL DEFAULT 0,
    inventory_count INTEGER NOT NULL DEFAULT 0 CHECK (inventory_count >= 0),
    is_available BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Orders Table
CREATE TABLE public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number TEXT NOT NULL UNIQUE,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT,
    shipping_address JSONB NOT NULL,
    billing_address JSONB,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled')),
    subtotal_cents INTEGER NOT NULL CHECK (subtotal_cents >= 0),
    shipping_cents INTEGER NOT NULL DEFAULT 0,
    tax_cents INTEGER NOT NULL DEFAULT 0,
    total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
    currency TEXT NOT NULL DEFAULT 'INR',
    razorpay_order_id TEXT UNIQUE,
    razorpay_payment_id TEXT UNIQUE,
    razorpay_signature TEXT,
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Webhook Events Idempotency Table
CREATE TABLE public.webhook_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id TEXT NOT NULL UNIQUE,
    event_type TEXT NOT NULL,
    payload JSONB NOT NULL,
    status TEXT NOT NULL DEFAULT 'processing' CHECK (status IN ('processing', 'succeeded', 'failed')),
    error_message TEXT,
    processed_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);
```

### 4.2 Row Level Security (RLS) Policy Architecture

Every table enforces Row Level Security:

```sql
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;

-- 1. Products: Public read for active products; Admin full access
CREATE POLICY "Public read active products" ON public.products
    FOR SELECT USING (is_active = true);

CREATE POLICY "Admin manage products" ON public.products
    FOR ALL TO authenticated
    USING (auth.jwt() ->> 'role' = 'admin')
    WITH CHECK (auth.jwt() ->> 'role' = 'admin');

-- 2. Variants: Public read for active products
CREATE POLICY "Public read variants" ON public.product_variants
    FOR SELECT USING (is_available = true);

-- 3. Orders: Customer read own orders; Service role / Admin manage
CREATE POLICY "Users read own orders" ON public.orders
    FOR SELECT TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Admin view all orders" ON public.orders
    FOR ALL TO authenticated
    USING (auth.jwt() ->> 'role' = 'admin');

-- 4. Webhook Events & Audit Logs: Deny public access, Service role only
-- (Default deny active on all unmentioned roles)
```

---

## 5. Razorpay Payment & Webhook Architecture

The payment flow guarantees that prices and stock cannot be tampered with by the client, and all transactions are cryptographically verified using HMAC-SHA256:

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Customer (Browser)
    participant Storefront as Next.js UI (Vercel)
    participant RouteHandler as Route Handlers (Vercel Serverless)
    participant Supabase as PostgreSQL (Supabase)
    participant Razorpay as Razorpay Gateway
    participant Resend as Resend Email Service

    Customer->>Storefront: Clicks Checkout in Cart Drawer
    Storefront->>RouteHandler: POST /api/checkout/create-order (items: variantId, quantity)
    Note over RouteHandler: Validates schema with Zod & checks rate limit
    RouteHandler->>Supabase: Canonical price lookup in paise & atomic inventory reservation
    Supabase-->>RouteHandler: Return verified unit_price_cents & stock status
    Note over RouteHandler: Computes total in paise (Zero Client Trust)
    RouteHandler->>Razorpay: razorpay.orders.create(amount, currency, receipt, notes)
    Razorpay-->>RouteHandler: Return razorpayOrderId, amount, currency
    RouteHandler->>Supabase: Insert orders (status: pending, razorpayOrderId)
    RouteHandler-->>Storefront: Return orderId, razorpayOrderId, amount, currency, keyId
    Storefront->>Customer: Dynamically load checkout.js and launch Razorpay Modal
    Customer->>Razorpay: Pays via UPI (QR / Intent), Card, or Netbanking
    Razorpay-->>Storefront: Modal returns payment credentials
    
    par Synchronous Client Verification
        Storefront->>RouteHandler: POST /api/checkout/verify (order_id, payment_id, signature)
        Note over RouteHandler: Verify HMAC-SHA256 signature via crypto.timingSafeEqual
        RouteHandler->>Supabase: Update orders (status: paid, razorpay_payment_id, signature)
        RouteHandler->>Resend: Dispatch Order Confirmation Email
        RouteHandler-->>Storefront: Return verification status (success: true)
        Storefront->>Customer: Show Order Confirmed toast and clear cart
    and Asynchronous Signed Webhook
        Razorpay->>RouteHandler: POST /api/webhooks/razorpay (rawBody, x-razorpay-signature)
        Note over RouteHandler: Verify signature with RAZORPAY_WEBHOOK_SECRET (timingSafeEqual)
        RouteHandler->>Supabase: Check webhook_events for event or payment ID (Idempotency)
        alt Event already processed
            RouteHandler-->>Razorpay: 200 OK (Skip duplicate)
        else Fresh Event (order.paid or payment.captured)
            RouteHandler->>Supabase: Insert webhook_events (status: processing)
            RouteHandler->>Supabase: Update orders (status: paid, paid_at: now())
            RouteHandler->>Resend: Dispatch Order Confirmation Email
            Resend-->>Customer: Deliver branded receipt and artisan details
            RouteHandler-->>Razorpay: 200 OK
        end
    end
```

---

## 6. Concurrency Control & Inventory Reservation

To prevent race conditions during high-demand collection drops, BUNLO implements an **atomic PostgreSQL RPC decrement procedure**:

```sql
CREATE OR REPLACE FUNCTION public.reserve_variant_inventory(
    p_variant_id UUID,
    p_quantity INTEGER
) RETURNS BOOLEAN AS $$
DECLARE
    v_current_stock INTEGER;
BEGIN
    -- Row-level lock to prevent simultaneous decrements
    SELECT inventory_count INTO v_current_stock
    FROM public.product_variants
    WHERE id = p_variant_id
    FOR UPDATE;

    IF v_current_stock >= p_quantity THEN
        UPDATE public.product_variants
        SET inventory_count = inventory_count - p_quantity,
            updated_at = now()
        WHERE id = p_variant_id;
        RETURN TRUE;
    ELSE
        RETURN FALSE;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

---

## 7. Transactional Email Pipeline (Resend)

Emails are triggered exclusively by the Railway webhook handler after payment confirmation:
1. **Order Confirmation (`OrderConfirmationEmail.tsx`)**:
   * Order number, delivery address, estimated delivery / MTO crafting lead time.
   * Itemized breakdown with thumbnails, sizes, and price.
   * Brand message on artisan origin and wool care advice.
2. **Shipping Notification (`OrderShippedEmail.tsx`)**:
   * Carrier tracking code, estimated delivery date.
3. **Template Engine**: Built with `@react-email/components` for cross-client HTML compatibility.
