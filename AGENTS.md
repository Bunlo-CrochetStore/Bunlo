# AGENTS.md — BUNLO Project Agent Directives & Guidelines

## 1. Project Context: BUNLO (बुन लो)
BUNLO is a production-grade e-commerce application for artisanal handmade knitwear and crochet accessories. 
The system is built on:
- **Frontend**: Next.js 15 (App Router, Tailwind CSS, TypeScript) on Vercel
- **Backend API**: Node.js / Express (TypeScript, Zod, Helmet) on Railway
- **Database & Auth**: Supabase PostgreSQL (100% RLS) + Supabase Auth
- **Payments**: Stripe (Checkout Sessions + Signed Webhook Worker)
- **Transactional Emails**: Resend
- **Observability**: Sentry + OpenReplay (Masked inputs)

---

## 2. Core Operational Rules for AI Agents

1. **Gate Protocol Enforcement**:
   - Work in strict sequential gates. Do not jump ahead to scaffolding or code changes without user review and confirmation where gated.
2. **Living Documentation & Graphify Sync**:
   - Every file created or updated must be documented in `Explanation.md`.
   - After file modifications, run `graphify update .` to keep the AST knowledge graph synchronized.
3. **Zero Client Trust**:
   - Never trust prices, stock counts, discounts, or calculation totals sent from the browser. All canonical commerce math is executed on the Railway backend against Supabase.
4. **66-Point Security Compliance**:
   - Strictly follow the controls in `SECURITY.md`. Never use `NEXT_PUBLIC_` for server secrets (`STRIPE_SECRET_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`).
5. **Design Craft & Motion Standards**:
   - Follow `DESIGN.md` for the exact color palette (`#FFFFFF`, `#111111`, `#E84A27`, `#E5E5E5`, `#F9F9F9`), typography (`Plus Jakarta Sans` + `IBM Plex Mono`), and the scroll-driven radial blur dispersion physics.
