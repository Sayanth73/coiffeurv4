---
project_name: 'Coiffeur v2'
user_name: 'Sayanth'
date: '2026-01-24'
sections_completed: ['technology_stack', 'implementation_rules', 'usage_guidelines']
status: complete
rule_count: 5
optimized_for_llm: true
existing_patterns_found: 3
---

# Project Context for AI Agents

_This file contains critical rules and patterns that AI agents must follow when implementing code in this project. Focus on unobvious details that agents might otherwise miss._

---

## Technology Stack & Versions

*   **Framework:** Next.js 15 (App Router)
*   **Language:** TypeScript 5+ (Strict Mode)
*   **Database:** Supabase (PostgreSQL 16)
*   **Auth:** Supabase Auth (SSR Package: `@supabase/ssr`)
*   **Styling:** Tailwind CSS 4 + Shadcn UI
*   **State Management:** React Query v5 + Server Actions (No API Routes)
*   **Infrastructure:** Vercel (Edge Middleware for Subdomains)

## Critical Implementation Rules

### 1. Security First (RLS)
*   **Rule:** Every single DB query MUST be scoped to a `tenant_id`.
*   **Anti-Pattern:** `supabase.from('appointments').select('*')` (Dangerous! Leaks other salons' data).
*   **Correct:** `supabase.from('appointments').select('*').eq('tenant_id', tenantId)`.
*   **Enforcement:** Rely on RLS policies in SQL, but ALWAYS send `tenant_id` in write operations.

### 2. No API Routes (Server Actions Only)
*   **Rule:** Do NOT create `/app/api/...` endpoints. Use **Server Actions** (`'use server'`) for all mutations (Create, Update, Delete).
*   **Why:** Better type safety, less boilerplate, direct DB access.
*   **Exception:** Webhooks (Stripe) which typically need a GET/POST route handler.

### 3. Multi-Tenancy Routing
*   **Rule:** The app uses **Subdomain Routing**.
*   **Pattern:** `client.coiffeur.com` -> Rewritten by Middleware to `/app/[domain]/client`.
*   **Implication:** When linking pages, handle the domain context carefully. `useParams()` will likely contain `domain`.

### 4. Code Organization
*   **Public Pages:** `/app/[domain]`
*   **Private Dashboard:** `/app/app` (Protected by Auth Middleware)
*   **Shared Components:** `/components/ui` (Shadcn)
*   **Business Logic:** `/components/actions` (Server Actions)

### 5. Deployment
*   **Environment:** Vercel Pro.
*   **Command:** `npm run build`.
*   **Constraint:** Edge Middleware cannot use all Node.js APIs. Keep Middleware logic light (Routing + Auth checks only).

---

## Usage Guidelines

**For AI Agents:**
-   Read this file before implementing any code.
-   Follow ALL rules exactly as documented.
-   When in doubt between standard Next.js patterns and this file, THIS FILE wins (e.g. Server Actions over API Routes).

**For Humans:**
-   Keep this file lean.
-   Update when stack changes (e.g. migrating to Next.js 16).

