# BUNLO (बुन लो) — Comprehensive 66-Point Security Specification

---

## 1. Threat Model & Security Posture

As an artisanal luxury e-commerce platform processing customer payments, personal identity information (PII), and order histories, BUNLO adheres to a **defense-in-depth, zero-client-trust security architecture**. 

We assume that:
* The client browser is an untrusted environment susceptible to manipulation, script injection, and price tampering.
* Public API endpoints are subject to automated credential stuffing, distributed denial of service (DDoS), and scraping.
* Third-party integrations (Razorpay, Resend, Supabase) must communicate over authenticated, cryptographically signed, and strictly validated channels.

---

## 2. The 66 Mandatory Security Controls Matrix

### Section A: Secrets, Credentials & Environment Hygiene

#### 1. Check Exposed DB Credentials
* **Threat**: Direct exposure of database connection strings or `SUPABASE_SERVICE_ROLE_KEY` to the browser, allowing arbitrary read/write access.
* **Mitigation**: Strict perimeter isolation. Direct database connections and `SUPABASE_SERVICE_ROLE_KEY` exist exclusively inside Vercel server environment variables, guarded by `import 'server-only'`.
* **Implementation**: `apps/web/lib/server/env.ts` and `apps/web/lib/server/supabase.ts` validate and encapsulate DB credentials; client components receive only `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
* **Audit**: Static analysis & build checks verify `server-only` stops any accidental import into client components.

#### 2. Public `.env` Files
* **Threat**: Web server misconfiguration serving `.env` or `.env.local` files containing secrets over HTTP.
* **Mitigation**: Server rules in Next.js explicitly reject any request starting with `/.env`; `.gitignore` contains `**/.env*` except `.env.example`.
* **Implementation**: `.gitignore` rules + Vercel route filter headers.
* **Audit**: Automated test against `/.env`, `/.env.local`, `/.env.production` expecting HTTP 404/403.

#### 3. Hardcoded Secrets
* **Threat**: Developers accidentally committing API keys, JWT secrets, or private keys directly into git.
* **Mitigation**: Runtime environment variable validation using strict Zod schemas (`serverEnvSchema.parse(process.env)`). Application fails on startup if any secret is missing or default in production.
* **Implementation**: `apps/web/lib/server/env.ts` (`import 'server-only'`).
* **Audit**: Startup test with empty environment variables ensuring immediate clean exit with error.

#### 4. Secrets in Git
* **Threat**: Sensitive credentials committed in historic git commits.
* **Mitigation**: Local pre-commit hooks configured with `gitleaks` and `trufflehog` scanning all staged diffs before commit creation.
* **Implementation**: `.gitleaks.toml` configuration and pre-commit hook in `.husky` / `.git/hooks`.
* **Audit**: CI/CD pipeline runs `gitleaks detect --source . --verbose` on every pull request.

#### 5. Secrets in JS Bundles
* **Threat**: Server secrets bundled into client JavaScript chunks via improper imports or Webpack bundling.
* **Mitigation**: Next.js tree-shaking & `import 'server-only'` enforcement. Private environment variables (`RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`) never use the `NEXT_PUBLIC_` prefix and are strictly isolated inside `apps/web/lib/server/`. The client receives only `NEXT_PUBLIC_RAZORPAY_KEY_ID`.
* **Implementation**: `import 'server-only'` in all server modules; any illegal client import throws a compilation error during `next build`.
* **Audit**: CI step regex scans `.next/static/**/*.js` for `rzp_live_secret`, `re_`, or service role patterns.

#### 6. Exposed Environments
* **Threat**: Development or staging databases cross-connected to production environments, leading to data corruption.
* **Mitigation**: Isolated projects and distinct credentials across `development`, `staging`, and `production` in Vercel, Supabase, and Razorpay.
* **Implementation**: Separate Razorpay test keys (`rzp_test_...`) vs. live keys (`rzp_live_...`); distinct Supabase project instances.
* **Audit**: Environment check in `env.ts` ensuring `NODE_ENV === 'production'` rejects test credentials.

#### 7. Default Credentials
* **Threat**: Factory default database or admin accounts exploited by attackers.
* **Mitigation**: Zero default passwords. All database users and Supabase administrative accounts use high-entropy random strings generated during provisioning.
* **Implementation**: Documented in infrastructure setup runbooks.
* **Audit**: Verification check during initial onboarding ensuring all demo accounts are disabled.

#### 8. Sensitive Info Leak in Errors
* **Threat**: Stack traces, SQL queries, or internal file paths leaked to users in error responses.
* **Mitigation**: Global error handling middleware intercepts all exceptions. In production, returns generic messages (`"An unexpected error occurred"`) alongside a unique `requestId` while forwarding details to Sentry.
* **Implementation**: `apps/api/src/middleware/errorHandler.ts`.
* **Audit**: Integration tests triggering 500 errors verify response body contains zero stack traces or table names.

#### 9. Sensitive Browser Storage
* **Threat**: Storing auth tokens, payment info, or PII in `localStorage` / `sessionStorage` where XSS can steal them.
* **Mitigation**: Auth session tokens stored exclusively in `HttpOnly`, `Secure`, `SameSite=Lax` cookies inaccessible to JavaScript.
* **Implementation**: Supabase auth helper configured with cookie storage mode (`@supabase/ssr`).
* **Audit**: Browser test verifies `localStorage` and `sessionStorage` contain zero tokens or credit card information.

---

### Section B: Authentication, Session Management & Access Control

#### 10. Weak Auth Password Policies
* **Threat**: Brute-forcing weak customer or administrator passwords.
* **Mitigation**: Enforce minimum 12 characters, requiring uppercase, lowercase, numbers, and special symbols via Supabase Auth password policy settings.
* **Implementation**: Supabase Auth configuration + Zod schema validation on registration.
* **Audit**: Registration test with passwords `< 12` characters or common dictionary words expects 400 rejection.

#### 11. Misconfigured Auth & OAuth Redirects
* **Threat**: Open redirect attacks via manipulated OAuth callback URLs.
* **Mitigation**: Strict allowlist of redirect URIs in Supabase Auth (strictly `https://bunlo.com/auth/callback` and `http://localhost:3000/auth/callback`).
* **Implementation**: Supabase dashboard configuration; email verification enforced before enabling customer orders.
* **Audit**: OAuth test attempting redirect to `https://attacker.com` expects immediate rejection.

#### 12. No MFA for Admin Accounts
* **Threat**: Compromised admin credentials leading to store takeover.
* **Mitigation**: Enforce Time-based One-Time Password (TOTP) Multi-Factor Authentication (MFA) on all accounts with `role === 'admin'`.
* **Implementation**: Supabase Auth MFA policies and administrative route checks.
* **Audit**: Admin login flow test verifies secondary TOTP challenge is required before issuing admin session.

#### 13. Account Enumeration
* **Threat**: Attackers probing endpoints to determine whether an email is registered.
* **Mitigation**: Consistent timing and generic messaging on login, signup, and password reset (`"If an account exists, a link has been dispatched"`).
* **Implementation**: `apps/api/src/modules/auth/authController.ts`.
* **Audit**: Automated test measures response timing and verifies identical HTTP response bodies for existing vs. non-existing emails.

#### 14. Broken Password Reset
* **Threat**: Password reset token interception or reuse.
* **Mitigation**: Cryptographically secure, single-use reset tokens with a 15-minute expiration window bound to the user session.
* **Implementation**: Supabase Auth managed reset token flow.
* **Audit**: Verification test ensuring reset tokens cannot be reused or accepted after 15 minutes.

#### 15. Weak Session Management
* **Threat**: Session hijacking and stale session exploitation.
* **Mitigation**: 15-minute access token lifespan, rotating refresh tokens, automatic session revocation upon password or role change.
* **Implementation**: Supabase JWT session configuration with sliding window refresh.
* **Audit**: Test verifying session token is invalidated immediately upon user password change.

#### 16. JWT Secrets & Signature Validation
* **Threat**: Tampered JWT payloads bypassing authentication checks.
* **Mitigation**: Railway API verifies JWT signatures against Supabase JWKS or secret; validates `iss`, `aud`, `exp`, and `sub` claims on every protected request.
* **Implementation**: `apps/api/src/middleware/authGuard.ts`.
* **Audit**: Test with modified JWT payload or forged signature expects immediate 401 Unauthorized.

#### 17. Missing Authorization Checks
* **Threat**: Unauthenticated users accessing administrative or customer-specific endpoints.
* **Mitigation**: Deny-by-default route architecture. Explicit `authGuard` and `roleGuard('admin')` middleware mounted on all protected endpoints.
* **Implementation**: `apps/api/src/routes/adminRoutes.ts` and `orderRoutes.ts`.
* **Audit**: Automated route scanner verifies 100% of non-public routes reject requests lacking authorization headers.

#### 18. Cross-User Access
* **Threat**: User A accessing User B's orders or profile information.
* **Mitigation**: Every database query scopes `WHERE user_id = auth.uid()`. Supabase RLS policies enforce this at the database engine level.
* **Implementation**: Supabase RLS policies on `orders` and `carts`.
* **Audit**: Test where User A attempts to `GET /api/orders/:user_b_order_id` expects 403/404.

#### 19. IDOR / BOLA Prevention
* **Threat**: Sequential integer IDs (`/orders/101`) enabling enumeration of all platform transactions.
* **Mitigation**: Universal adoption of non-enumerable, time-ordered `UUIDv7` keys. Resource ownership verified on every read/write call.
* **Implementation**: Database schema UUID primary keys + ownership validation in route controllers.
* **Audit**: Insecure direct object reference penetration test checking random UUID requests return 404 without leaking existence.

#### 20. Unprotected Admin Routes
* **Threat**: Public access to inventory adjustments, price edits, or order management.
* **Mitigation**: Strict server-side verification of user role (`jwt.role === 'admin'`) and MFA status before rendering or executing admin operations.
* **Implementation**: Next.js middleware + Railway Express `requireAdmin` middleware.
* **Audit**: Test verifying non-admin users cannot access `/admin` or invoke `/api/admin/*`.

#### 21. Client-Only Security Fallacy
* **Threat**: Relying on hidden buttons or React state guards for authorization.
* **Mitigation**: Zero security logic entrusted to the client. Frontend UI elements are treated purely as visual conveniences; 100% of business and access rules are enforced on Railway and Supabase.
* **Implementation**: Server-side validation on every POST/PUT/DELETE endpoint.
* **Audit**: Direct HTTP curl requests bypassing the UI to test server-side refusal.

---

### Section C: Database, Cloud & Infrastructure Security

#### 22. Open DB Permissions
* **Threat**: Malicious actor accessing the database through exposed Supabase REST endpoints.
* **Mitigation**: Row Level Security (`ENABLE ROW LEVEL SECURITY`) activated on 100% of public tables. Default rule is complete deny.
* **Implementation**: Migration SQL script `20261026_init_schema.sql`.
* **Audit**: Automated query checks: `SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND rowsecurity = false;` (must return 0 rows).

#### 23. Excessive DB Permissions
* **Threat**: Compromised API executing database drop or administrative commands.
* **Mitigation**: Least privilege principle. The Railway API connects via an application role restricted to DML (SELECT, INSERT, UPDATE, DELETE); DDL is locked to migrations.
* **Implementation**: Dedicated Postgres role configuration in Supabase.
* **Audit**: Application connection test attempting `CREATE TABLE` or `DROP TABLE` expects permission denied error.

#### 24. Poor Tenant / User Isolation
* **Threat**: Guest checkout data leaking across different visitor sessions.
* **Mitigation**: Guest carts bound to high-entropy, cryptographically random session tokens stored in secure cookies.
* **Implementation**: `carts.session_token` column indexed with unique constraint and short TTL (7 days).
* **Audit**: Multi-session isolation test ensuring Token A cannot query Token B's cart.

#### 25. Unencrypted Data
* **Threat**: Eavesdropping on traffic in transit or physical storage compromise.
* **Mitigation**: TLS 1.3 enforced on all incoming and outgoing connections across Vercel, Railway, and Supabase; AES-256 encryption at rest for database and storage buckets.
* **Implementation**: HSTS headers + Supabase managed disk encryption.
* **Audit**: SSL Labs test verifying A+ rating and rejection of TLS < 1.2.

#### 26. Cloud Service Misconfiguration
* **Threat**: Publicly writeable storage buckets or unprotected preview deployments.
* **Mitigation**: Supabase storage bucket `product-images` is public read-only; upload requires admin service role. Vercel deployment protection enabled on preview branches.
* **Implementation**: Supabase Storage RLS policies + Vercel team security settings.
* **Audit**: Unauthenticated `PUT` request to storage bucket expects 403 Forbidden.

#### 27. No Backups / Restores
* **Threat**: Data loss due to accidental deletion, corruption, or ransomware.
* **Mitigation**: Daily automated database backups on Supabase with point-in-time recovery (PITR) enabling restoration to any second within the retention window.
* **Implementation**: Documented restoration runbook in Section 3 of this document.
* **Audit**: Quarterly dry-run database restore drill to staging environment.

#### 28. Exposed Internal Dashboards
* **Threat**: Publicly exposed metrics or admin dashboards.
* **Mitigation**: Supabase Studio, Railway dashboard, Sentry, and OpenReplay protected by corporate SSO, strong passwords, and IP allowlists where supported.
* **Implementation**: Cloud provider security configurations.
* **Audit**: Security checklist verification before production launch.

---

### Section D: API, Input Validation & Injection Defense

#### 29. APIs + User Inputs Validation
* **Threat**: Unexpected data shapes causing crashes or exploiting downstream logic.
* **Mitigation**: 100% of request bodies, query parameters, URL params, and headers are validated using strict Zod schemas (`z.object({ ... }).strict()`) that reject unknown fields.
* **Implementation**: `packages/shared/src/schemas/*.ts` and validation middleware.
* **Audit**: Fuzzing test feeding malformed JSON and extra fields expecting 400 Bad Request.

#### 30. Input Validation (Length & Type Constraints)
* **Threat**: Buffer overflow, regex DOS (ReDoS), or memory exhaustion via huge string inputs.
* **Mitigation**: Strict length bounds on all string fields (e.g., name $\le 100$ chars, email $\le 255$ chars, notes $\le 500$ chars).
* **Implementation**: Zod `.min()`, `.max()`, `.regex()` constraints.
* **Audit**: Payload test sending 1MB string to checkout endpoint expecting 400 rejection.

#### 31. Mass Assignment Vulnerability
* **Threat**: Attackers injecting `role: "admin"` or `is_paid: true` into update payloads.
* **Mitigation**: Strict DTOs picking allowed fields. Never pass raw `req.body` into database queries.
* **Implementation**: Explicit field mapping in controllers (`const { quantity } = updateCartSchema.parse(req.body)`).
* **Audit**: Test passing `role: "admin"` to profile update endpoint verifying role remains unchanged.

#### 32. Cross-Site Scripting (XSS)
* **Threat**: Malicious JavaScript executed in customer browsers via stored reviews or product fields.
* **Mitigation**: React automatic JSX escaping, `DOMPurify` sanitization for any rich content, and strict Content-Security-Policy (CSP) header forbidding `unsafe-inline` scripts.
* **Implementation**: `apps/web/next.config.mjs` CSP headers.
* **Audit**: Injection of `<script>alert(1)</script>` into customer fields verified to render harmlessly as escaped text.

#### 33. Cross-Site Request Forgery (CSRF)
* **Threat**: Malicious websites issuing unauthorized state-changing requests on behalf of an authenticated user.
* **Mitigation**: `SameSite=Lax` (or `Strict`) on all auth cookies, explicit `Origin` and `Referer` header verification on Railway backend, anti-CSRF tokens for sensitive state mutations.
* **Implementation**: `apps/api/src/middleware/corsAndCsrf.ts`.
* **Audit**: Cross-origin POST request with spoofed origin expecting 403 Forbidden.

#### 34. Command Injection
* **Threat**: User input executed in underlying operating system shell.
* **Mitigation**: Zero use of `exec`, `spawn`, or `eval` with user input. All file operations utilize safe Node.js `fs/promises` APIs with fixed paths.
* **Implementation**: Codebase-wide ban enforced via ESLint rule `security/detect-child-process`.
* **Audit**: Grep check across codebase confirming no instances of `child_process.exec`.

#### 35. Insecure Deserialization
* **Threat**: Remote code execution via deserialized untrusted object streams.
* **Mitigation**: Only standard `JSON.parse` with strict payload size limits (`express.json({ limit: '10kb' })`).
* **Implementation**: `apps/api/src/index.ts`.
* **Audit**: Test sending 50KB payload expecting 413 Payload Too Large.

#### 36. Path Traversal
* **Threat**: Arbitrary file read via `../` sequences in file or image requests.
* **Mitigation**: File requests reject `..` and resolve paths strictly within designated sandboxes using `path.resolve` and boundary verification.
* **Implementation**: Static asset serving controllers.
* **Audit**: Test requesting `GET /api/images/../../../../etc/passwd` expecting 400/404.

#### 37. Insecure File Uploads
* **Threat**: Executable scripts uploaded disguised as images.
* **Mitigation**: Validate MIME type against allowlist (`image/jpeg`, `image/png`, `image/webp`), verify magic bytes file signatures, enforce 5MB limit, strip EXIF data, rename to random UUIDv7, store in non-executable Supabase bucket.
* **Implementation**: `apps/api/src/services/uploadService.ts`.
* **Audit**: Test uploading PHP/EXE disguised as `.jpg` expecting upload rejection based on magic bytes mismatch.

#### 38. Server-Side Request Forgery (SSRF)
* **Threat**: Backend tricked into querying internal network interfaces (`169.254.169.254`, `localhost`).
* **Mitigation**: Disallow arbitrary outbound URLs. Outbound requests strictly connect to hardcoded Razorpay and Resend SDK endpoints.
* **Implementation**: No dynamic fetch endpoints accepting user URLs.
* **Audit**: Code scan verifying zero dynamic `fetch(userSuppliedUrl)` calls.

#### 39. Open Redirects
* **Threat**: Phishing attacks leveraging trusted `bunlo.com/login?redirect=...` links.
* **Mitigation**: `redirect_to` parameters strictly validated against internal relative paths (must start with `/` and not `//`).
* **Implementation**: Auth callback redirection helper.
* **Audit**: Test with `redirect=https://evil.com` expecting redirect to fall back to `/`.

#### 40. Unsecured Orphan Endpoints
* **Threat**: Leftover debug or experimental endpoints left exposed without auth.
* **Mitigation**: Automated route auditing in tests ensuring every registered Express and Next.js route has an assigned test suite and explicit middleware.
* **Implementation**: `tests/security/route-audit.test.ts`.
* **Audit**: Route inspection script enumerates all endpoints and verifies middleware attachment.

---

### Section E: Payments, Webhooks, Business Logic & Concurrency

#### 41. Frontend Payment Checks Fallacy
* **Threat**: Client modifies product price in JavaScript before sending to checkout.
* **Mitigation**: **ZERO trust in client prices.** The client sends only `variant_id` and `quantity`. The Railway backend queries Supabase for the canonical price in integer paise (INR) when creating the Razorpay Order via `razorpay.orders.create`.
* **Implementation**: `apps/api/src/modules/checkout/checkoutController.ts`.
* **Audit**: Test sending manipulated `unit_price: 1` expecting Razorpay order to strictly reflect canonical database price (e.g. ₹3,400 / 340000 paise).

#### 42. Unsigned Webhooks & Client Verification
* **Threat**: Attackers forging fake payment verification or webhook payloads to trigger fraudulent order fulfillment.
* **Mitigation**:
  1. **Client Signature Verification (`POST /api/checkout/verify`)**: Server generates expected HMAC-SHA256 signature `crypto.createHmac('sha256', RAZORPAY_KEY_SECRET).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex')` and validates against `razorpay_signature` using `crypto.timingSafeEqual`.
  2. **Signed Webhooks (`POST /api/webhooks/razorpay`)**: Raw byte-stream body captured (`express.raw({ type: 'application/json' })`) and verified using `crypto.createHmac('sha256', RAZORPAY_WEBHOOK_SECRET).update(rawBody).digest('hex')` compared with `x-razorpay-signature` using `crypto.timingSafeEqual`.
* **Implementation**: `apps/api/src/modules/checkout/checkoutController.ts` and `apps/api/src/modules/webhooks/razorpayWebhook.ts`.
* **Audit**: Test sending fake verification signature and fake webhook payload with invalid signature expecting 400 Bad Request.

#### 43. Webhook Replay Attacks
* **Threat**: Attackers capturing a valid signed webhook and resending it repeatedly.
* **Mitigation**: Processed event ID or `payment.id` recorded in `webhook_events` table with unique constraint. Duplicates immediately return HTTP 200 and are skipped without re-processing.
* **Implementation**: Database idempotency check in webhook worker.
* **Audit**: Replay test resending identical webhook payload verifying database creates only one order and dispatches only one confirmation email.

#### 44. Business Logic Abuse
* **Threat**: Ordering negative quantities (`qty: -1`) to reduce total price, or integer overflow.
* **Mitigation**: Zod schema enforces `quantity` is a positive integer between 1 and 10 (`z.number().int().min(1).max(10)`).
* **Implementation**: `cartItemSchema` in `packages/shared`.
* **Audit**: Test submitting `quantity: -5` or `quantity: 0` expecting 400 validation error.

#### 45. Race Conditions & Double-Spend
* **Threat**: Two customers purchasing the last remaining handmade sweater simultaneously.
* **Mitigation**: Atomic database transaction with row-level locking (`SELECT ... FOR UPDATE` via `reserve_variant_inventory` Postgres RPC procedure).
* **Implementation**: Supabase RPC procedure `reserve_variant_inventory`.
* **Audit**: Concurrency test running 10 parallel checkout requests against an item with stock = 1; exactly 1 succeeds, 9 fail gracefully.

---

### Section F: Network, Headers, Rate Limiting & Timeouts

#### 46. Permissive CORS
* **Threat**: Malicious websites invoking backend APIs on behalf of logged-in visitors.
* **Mitigation**: CORS middleware explicitly configured to allow ONLY `https://bunlo.com` (and `http://localhost:3000` in development). `Access-Control-Allow-Origin: *` is strictly forbidden.
* **Implementation**: `apps/api/src/middleware/cors.ts`.
* **Audit**: Test sending `Origin: https://evil.com` expecting no CORS headers in response.

#### 47. Rate Limiting
* **Threat**: Brute-force attacks, credential stuffing, and checkout denial of service.
* **Mitigation**: Serverless-compatible sliding window rate limiter backed by in-memory token cache and IP extraction (`x-forwarded-for`):
  * `/api/checkout/*`: 30 requests / minute
  * General API: 60 requests / minute
* **Implementation**: `apps/web/lib/server/rateLimit.ts` (`import 'server-only'`).
* **Audit**: Automated test sending rapid requests to checkout endpoint verifying HTTP 429 Too Many Requests with `Retry-After` headers after threshold.

#### 48. Missing Security Headers
* **Threat**: Clickjacking, MIME confusion, protocol downgrade attacks, and unauthorized payment frame hijacking.
* **Mitigation**: Enforce the following headers across all responses via Edge Middleware:
  * `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
  * `X-Content-Type-Options: nosniff`
  * `X-Frame-Options: DENY`
  * `Referrer-Policy: strict-origin-when-cross-origin`
  * `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(self "https://checkout.razorpay.com")`
  * `Content-Security-Policy`: strict whitelisting allowing Razorpay checkout (`https://checkout.razorpay.com`), Unsplash photography, Google Fonts, and `frame-ancestors 'none'`.
  * `X-Request-Id`: cryptographic UUID assigned to every request for end-to-end tracing.
* **Implementation**: `apps/web/middleware.ts`.
* **Audit**: Automated middleware inspection test (`apps/web/tests/routeHandlers.test.ts`) verifying presence and exact values of all 7 security headers.

#### 49. Insecure Cookie Settings
* **Threat**: Cookie theft via JavaScript injection or unencrypted transmission.
* **Mitigation**: All cookies set with `HttpOnly = true`, `Secure = true` (in production), `SameSite = 'Lax'`, and explicit `Path = /`.
* **Implementation**: Express session / Supabase cookie configuration.
* **Audit**: Response header test verifying `Set-Cookie` directives include all four attributes.

#### 50. Missing Timeouts
* **Threat**: Slowloris attacks or hung outbound calls exhausting server sockets.
* **Mitigation**: Explicit timeouts on all outbound HTTP calls (8000ms via `AbortController`) and Express server socket timeout set to 15 seconds.
* **Implementation**: `apps/api/src/services/httpClient.ts` and server configuration.
* **Audit**: Test with simulated slow upstream response verifying request terminates at 8000ms.

#### 51. Checks Fail Open Fallacy
* **Threat**: Unhandled exceptions in authorization or rate limiting allowing unauthenticated access.
* **Mitigation**: All security middleware structured to **fail closed**: if a check encounters an unexpected error or database disconnect, it throws a 500/403 and denies access immediately.
* **Implementation**: Error handling inside `authGuard` and `rateLimiter`.
* **Audit**: Unit test mocking rate limiter database failure verifying request is denied rather than allowed.

---

### Section G: Observability, Logging, AI Safety & Supply Chain / CI-CD

#### 52. Exposed Production Debug Tools
* **Threat**: React DevTools, Swagger docs, or GraphQL playgrounds leaking schema and internal structures.
* **Mitigation**: Debug endpoints, API documentation viewers, and profiling tools are disabled when `NODE_ENV === 'production'`.
* **Implementation**: Conditional route mounting in `apps/api/src/index.ts`.
* **Audit**: HTTP request to `/docs`, `/swagger`, or `/debug` in production mode returns 404.

#### 53. Logs Leak Secrets & PII
* **Threat**: Authorization headers, passwords, credit card numbers, or customer emails logged to plaintext files.
* **Mitigation**: Pino structured logger configured with automatic redaction paths for `authorization`, `cookie`, `password`, `token`, `email`, `stripeSignature`, and `creditCard`.
* **Implementation**: `apps/api/src/utils/logger.ts`.
* **Audit**: Test logging simulated request verifying redacted fields appear as `"[REDACTED]"`.

#### 54. Verbose Production Errors
* **Threat**: Internal database query structures leaked to clients during unexpected failures.
* **Mitigation**: Return sanitized error responses with correlation `requestId`; full stack trace logged privately to Sentry.
* **Implementation**: `apps/api/src/middleware/errorHandler.ts`.
* **Audit**: Integration test inducing database error verifying response body contains only `{ error: "Internal Server Error", requestId: "..." }`.

#### 55. Exposed Logs
* **Threat**: Server log files stored in public web directory.
* **Mitigation**: Logs written exclusively to `stdout` / `stderr` captured by Railway's container log aggregator; zero log files written to disk.
* **Implementation**: Container standard logging configuration.
* **Audit**: HTTP request to `/logs`, `/app.log` returns 404.

#### 56. Exposed Source Maps
* **Threat**: Production JavaScript source maps revealing proprietary algorithms, internal comments, and file structures.
* **Mitigation**: `productionBrowserSourceMaps: false` in `apps/web/next.config.mjs`. Source maps uploaded privately to Sentry during build, then deleted from public assets.
* **Implementation**: Sentry Webpack plugin configuration.
* **Audit**: Verification check confirming `*.map` files do not exist in public build output.

#### 57. Missing Audit Logs
* **Threat**: Untracked modifications to product prices, inventory, or order statuses.
* **Mitigation**: Dedicated immutable `audit_logs` table in Supabase recording actor ID, IP, timestamp, old values, and new values for all sensitive events.
* **Implementation**: Database trigger on `products` and `orders` tables.
* **Audit**: Test updating a product price verifying corresponding row created in `audit_logs`.

#### 58. No Security Monitoring & Alerts
* **Threat**: Undetected attacks or prolonged outages.
* **Mitigation**: Sentry real-time alerting configured for spikes in 401/403 responses, webhook failures, and unhandled errors. OpenReplay configured with `maskAllInputs: true`.
* **Implementation**: Sentry project alert rules + OpenReplay tracker setup.
* **Audit**: Synthetic error trigger verifying Sentry alert event receipt.

#### 59. Prompt Injection (AI Features)
* **Threat**: Attackers manipulating AI prompts to reveal system instructions or execute unintended logic.
* **Mitigation**: Strict system/user message boundaries, input length restrictions, and isolation of AI context strictly to public catalog descriptions.
* **Implementation**: Shared AI utility schema validation.
* **Audit**: Penetration test attempting prompt escape verifying system refuses instruction override.

#### 60. Unpermissioned AI Access
* **Threat**: AI agent given direct database write access or administrative keys.
* **Mitigation**: AI integrations have read-only access strictly to public catalog tables; zero write permissions to orders, users, or credentials.
* **Implementation**: Dedicated read-only database views for search/AI tools.
* **Audit**: Verification of database user permissions assigned to AI services.

#### 61. Vulnerable Dependencies
* **Threat**: Known CVE vulnerabilities in open-source npm packages.
* **Mitigation**: Continuous vulnerability scanning with `npm audit` and Dependabot / Snyk integrated into CI. High/Critical CVEs fail the build.
* **Implementation**: `.github/workflows/security.yml` runs `npm audit --audit-level=high`.
* **Audit**: CI build pipeline verification step.

#### 62. Malicious Packages & Supply Chain
* **Threat**: Typosquatted or compromised npm dependencies executing malicious install scripts.
* **Mitigation**: Enforce `npm ci --ignore-scripts` in CI/CD environments; verify package checksums against `package-lock.json`.
* **Implementation**: CI workflow execution scripts.
* **Audit**: Build log inspection confirming scripts ignored during installation.

#### 63. Unpinned Build Dependencies
* **Threat**: Upstream breaking changes or silent subdependency compromises breaking production builds.
* **Mitigation**: Strict version pinning in `package.json` for security packages; commit `package-lock.json`; pin Node.js version in `.nvmrc` and Dockerfile (`node:20.15.0-alpine`).
* **Implementation**: `.nvmrc` and Dockerfile configurations.
* **Audit**: CI step checks for floating `^` or `~` on critical packages.

#### 64. Untrusted Build Actions
* **Threat**: Compromised third-party GitHub Actions injecting backdoors into release builds.
* **Mitigation**: All GitHub Actions pinned to full 40-character commit SHAs rather than mutable branch or tag names (e.g., `actions/checkout@b4ffde65f46336ab88eb53be808477a3936bae11`).
* **Implementation**: `.github/workflows/*.yml`.
* **Audit**: Linter rule ensuring zero `@v1` / `@v2` tags in workflow files.

#### 65. Insecure CI/CD Pipelines
* **Threat**: Pull requests from malicious forks exfiltrating deployment secrets.
* **Mitigation**: GitHub Actions default permissions set to `permissions: contents: read`. Secrets are never passed to pull requests triggered from forked repositories.
* **Implementation**: Top-level workflow permissions block.
* **Audit**: Workflow inspection verifying least-privilege token scope.

#### 66. Unreviewed Code & Automated Quality Gates
* **Threat**: Unchecked code slipping into production containing syntax, type, or lint bugs.
* **Mitigation**: Automated CI quality gates requiring 100% pass rate on `tsc --noEmit`, `eslint`, Vitest unit/integration tests, and Playwright end-to-end tests before deployment.
* **Implementation**: GitHub Actions branch protection rules.
* **Audit**: Branch rules prevent merge if any status check fails.

---

## 3. Incident Response & Disaster Recovery

### Severity 1 (Critical Security Incident):
* **Protocol**: Immediate key rotation (Stripe secret, Supabase service role), revoke all active sessions via Supabase Auth administrative API, initiate read-only maintenance mode on Vercel.
* **Notification**: Direct notification to stakeholders within 2 hours.

### Point-in-Time Database Recovery (PITR) Runbook:
1. Navigate to Supabase Dashboard > Project Settings > Backups.
2. Select **Point in Time Recovery**.
3. Choose recovery target timestamp (UTC) preceding the incident.
4. Clone to a staging project, verify table integrity (`orders`, `products`), and redirect Railway backend connection string.
