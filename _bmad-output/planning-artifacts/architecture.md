---
stepsCompleted:
  - step-01-init
  - step-02-context
  - step-03-starter
  - step-04-decisions
  - step-05-patterns
  - step-06-structure
  - step-07-validation
  - step-08-complete
status: complete
completedAt: '2026-01-24'
  - step-05-patterns
inputDocuments:
  - /Users/sayanth/Desktop/coiffeur v2/_bmad-output/planning-artifacts/prd.md
  - /Users/sayanth/Desktop/coiffeur v2/_bmad-output/analysis/brainstorming-session-2026-01-24.md
workflowType: 'architecture'
project_name: 'coiffeur v2'
user_name: 'say'
date: '2026-01-24'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**
Architecture must support 5 core modules based on the PRD:
1.  **Auth & Security:** Dual-layer auth (Staff vs Client) + Impersonation.
2.  **Agenda:** Real-time calendar manipulation (CRUD).
3.  **Booking Widget:** Public-facing, high-performance, unauthenticated flow.
4.  **POS/Business OS:** Transaction processing with inventory side-effects.
5.  **Platform Ops:** JSON-driven tenant provisioning (Infrastructure as Code logic).

**Non-Functional Requirements:**
- **Performance:** LCP < 1s for booking widget (Critical). Implies SSR/Static Generation for public pages.
- **Security:** RLS is non-negotiable for multi-tenancy.
- **Availability:** Offline-tolerance recommended for POS functions.

**Scale & Complexity:**
- Primary domain: Full-Stack B2B SaaS
- Complexity level: Medium (Due to High Security/Isolation constraints)
- Estimated architectural components: ~6 Core Data Models (Tenant, User, Service, Appointment, Product, Transaction)

### Technical Constraints & Dependencies
- **Strict RLS:** All queries must be scoped by .
- **Stripe Connect:** Tight integration required for onboarding and split payments.
- **Mobile-Native:** UI components must be touch-optimized and responsive (No "Desktop only" admin).

### Cross-Cutting Concerns Identified
- **Tenant Isolation:** Affects every single database query and API endpoint.
- **Notification System:** Global service needed for SMS (Transactional & Marketing separation).

## Starter Template Evaluation

### Primary Technology Domain
**Full-Stack Web (Next.js 15)** with extensive Edge Middleware usage for Subdomain Routing.

### Starter Options Considered

1.  **Vercel Platforms Starter:**
    *   *Pros:* The Gold Standard for Subdomain Routing (). Excellent Middleware examples.
    *   *Cons:* Uses Drizzle/Prisma + MySQL by default (usually), needs adaptation for Supabase RLS. Uses "Vercel Blob" for storage which we might not want (prefer Supabase Storage).

2.  **Supastarter / MakerKit:**
    *   *Pros:* "Battery-included" SaaS (Billing, Teams, Invites).
    *   *Cons:* **FEATURE BLOAT.** We have a "Concierge" model. We DO NOT want users to see a complex "Settings > Team > Billing" dashboard. We want a simple "Barber OS". These kits are too opinionated for our simplified UX.

3.  **Sean's MVP Boilerplate:**
    *   *Pros:* Simple, Supabase-native.
    *   *Cons:* Lacks the advanced Subdomain/Middleware architectural pattern we strictly need for the "Tenant Isolation" requirement.

### Selected Starter: Custom "Concierge" Stack (Hybrid)

**Rationale for Selection:**
We need the **Subdomain Logic** of *Vercel Platforms* but the **Backend Simplicity** of *Supabase*.
Pre-made SaaS kits are too heavy (Team management, Billing portals) for our "Concierge" requirements where *we* handle the admin.
We will build a clean Next.js 14/15 app using **Vercel's Middleware Pattern** for routing, connected to **Supabase** for RLS.

**Initialization Command:**

```bash
npx create-next-app@latest coiffeur-v2 --typescript --tailwind --eslint
npm install @supabase/ssr @supabase/supabase-js stripe
```

**Architectural Decisions Provided by Starter:**

**Language & Runtime:**
*   **TypeScript (Strict):** Mandatory for financial/booking logic safety.
*   **Next.js App Router:** Mandatory for Server Components (RSC) to keep the Booking Widget fast (LCP < 1s).

**Styling Solution:**
*   **Tailwind CSS + Shadcn/UI:** The industry standard for "Premium" fast UI.
*   **Framer Motion:** For the "Mobile-Native" feel (slide-overs, sticky states).

**State Management:**
*   **React Query (via TanStack):** For admin dashboard data syncing.
*   **Zustand:** For complex client-side state (POS Cart).

**Code Organization:**
*   `/app/[domain]`: Public facing booking pages (routed via middleware).
*   `/app/app`: Private SaaS Dashboard (Tenant view).
*   `/app/admin`: Platform Super-Admin (Your view).

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
1.  **Multi-Tenancy Pattern:** Subdomain Routing via Middleware (Vital for "Concierge" feeling).
2.  **Security Model:** Supabase RLS policies (Vital for data isolation).
3.  **Frontend Stack:** Next.js 15 App Router (Vital for LCP performance).

### Data Architecture

**Database:** Supabase (PostgreSQL 16)
-   **Strategy:** Single Database, Single Schema.
-   **Isolation:** Row Level Security (RLS) is ENFORCED on every table.
-   **Rationale:** Easiest to maintain for a solo dev. separate schemas are overkill for 50 salons.

### Authentication & Security

**Auth Provider:** Supabase Auth (SSR Package)
-   **Pattern:** Dual-Layer.
    -   *Global:* Platform Admin (You) -> Can see all rows.
    -   *Tenant:* Salon Owner -> Can see only salon_id not found
= not found
X not found.
-   **Middleware:** Vercel Middleware to rewrite  ->  internally.

### API & Communication Patterns

**API Strategy:** Next.js Server Actions
-   **Why:** Eliminates the need for a separate API layer/documentation. Direct function calls from UI to DB.
-   **Type Safety:** End-to-end type safety with TypeScript.

### Infrastructure & Deployment

**Strategy:** Free Tier First -> Upgrade on Revenue
-   **Phase 1 (Dev/Beta):** Vercel Hobby + Supabase Free.
    -   *Constraint:* Supabase pauses project after inactivity (requires manual wake-up). Perfectly fine for dev.
-   **Phase 2 (Production):** Vercel Pro () + Supabase Pro ().
    -   *Trigger:* First paying client.

### Decision Impact Analysis

**Implementation Sequence:**
1.  **Setup:** Project initialization with Shadcn/UI & Supabase clients.
2.  **Core:** Middleware for Subdomains + Login Page.
3.  **Feature:** Booking Widget (Public).
4.  **Feature:** Admin Dashboard (Private).

## Implementation Patterns & Consistency Rules

### Pattern Categories Defined

**Critical Conflict Points Identified:**
3 areas where AI agents (or devs) could make different choices: File Naming, Server Action Response Format, and Tenant Isolation Logic.

### Naming Patterns

**Database Naming Conventions:**
-   **Tables:** `snake_case` & plural (e.g. `users`, `appointments`).
-   **Columns:** `snake_case` (e.g. `created_at`, `salon_id`).
-   **Primary Keys:** `id` (UUID).
-   **Foreign Keys:** `singular_id` (e.g. `user_id`, `salon_id`).

**Code Naming Conventions:**
-   **Files:** `kebab-case` (e.g. `booking-widget.tsx`).
-   **Components:** `PascalCase` (e.g. `BookingWidget`).
-   **Functions/Actions:** `camelCase` (e.g. `createAppointment`, `getSalonDetails`).

### Structure Patterns

**Project Organization (Next.js App Router):**
-   `/app/[domain]`: Public pages (Booking) - routed via Middleware.
-   `/app/app`: Private SaaS Dashboard (Tenant view).
-   `/app/admin`: Platform Super-Admin.
-   `/components/ui`: Shared Shadcn UI components.
-   `/lib/supabase`: Database clients (Client & Server).

### Format Patterns

**API/Action Response Formats:**
Server Actions must return a consistent `ActionState` object:
```typescript
type ActionState<T> = {
  data?: T
  error?: string
}
```

### Communication Patterns

**State Management (React Query):**
-   **Keys:** Array format `['entity', id, { filters }]` (e.g. `['appointments', salon_id, { date: '2023-10-10' }]`).
-   **Mutations:** Must invalidate relevant queries upon success to ensure UI consistency.

### Enforcement Guidelines

**All AI Agents MUST:**
1.  **NEVER** create a database query without `eq('salon_id', id)` (unless Super Admin).
2.  **NEVER** put business logic in Client Components (Use Server Actions).
3.  **ALWAYS** use `kebab-case` for filenames to avoid case-sensitivity git issues.

## Project Structure & Boundaries

### Complete Project Directory Structure

**Core Tree (Next.js Application):**

```
coiffeur-v2/
├── next.config.mjs
├── tailwind.config.ts
├── package.json
├── middleware.ts              # Rewrite `salon.coiffeur.com` -> `/app/[domain]`
├── src/
│   ├── app/
│   │   ├── (marketing)/       # Site principal (www.coiffeur.com)
│   │   │   ├── page.tsx
│   │   │   └── actions.ts     # Create Salon Action
│   │   ├── [domain]/          # Tenant Public Routes (Wildcard)
│   │   │   ├── page.tsx       # Booking Widget Home
│   │   │   └── book/          # Booking Flow
│   │   │       └── page.tsx
│   │   ├── app/               # Private Tenant Dashboard
│   │   │   ├── layout.tsx     # Sidebar with Tenant Context
│   │   │   ├── (dashboard)/   # Main View
│   │   │   └── settings/      # POS Config
│   │   └── admin/             # Platform Super-Admin
│   ├── components/
│   │   ├── ui/                # Shadcn primitives
│   │   ├── actions/           # Server Actions (Business Logic)
│   │   │   ├── tenants.ts
│   │   │   ├── booking.ts
│   │   │   └── pos.ts
│   │   ├── layout/            # Shells, Sidebars
│   │   └── domain/            # Tenant-specific components
│   └── lib/
│       ├── supabase.ts        # Service Client (Admin)
│       ├── auth.ts            # Auth Helpers
│       └── utils.ts
├── supabase/
│   └── migrations/
│       └── 0000000000_init.sql # The Schema Source of Truth
└── public/
```

### New Database Schema (SQL)

**Critical Tables for Multi-Tenancy:**

```sql
-- 1. Tenants (Salons)
create table tenants (
  id uuid primary key default new_unique_id(),
  name text not null,
  slug text unique not null,
  domain text unique, -- custom domain (e.g. barber.com)
  plan text default 'free',
  created_at timestamptz default now()
);

-- 2. Profiles (Users linked to Tenants)
create table profiles (
  id uuid references auth.users not null primary key,
  tenant_id uuid references tenants(id), -- NULL = Super Admin
  role text check (role in ('owner', 'staff', 'admin')),
  full_name text
);

-- 3. Appointments (The Core Data)
create table appointments (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid references tenants(id) not null, -- RLS Key
  client_id uuid references clients(id),
  service_id uuid references services(id),
  starts_at timestamptz not null,
  status text default 'booked'
);

-- RLS Policy Example (Strict Isolation)
alter table appointments enable row level security;

create policy "Users can only see appointments of their own salon"
on appointments for select
using (
  tenant_id = (select tenant_id from profiles where id = auth.uid())
);
```

### Architectural Boundaries

**Integration Points:**
-   **API:** No public API. Front-end calls  which call DB directly.
-   **Middleware:** The "Router" that decides if you are on  (Dashboard) or  (Public).

**Data Boundaries:**
-   **Strict Rule:** Every single table (except ) MUST have .
-   **No Cross-Talk:** A query without  WHERE clause is forbidden in user-land code.

## Architecture Validation Results

### Coherence Validation ✅

**Decision Compatibility:**
The "Concierge Stack" (Next.js 15 + Supabase + Vercel) is highly coherent.
-   **Middleware** handles the routing complexity (Multi-tenant).
-   **Server Actions** handle the logic complexity (API-less).
-   **RLS** handles the security complexity (Isolation).
All parts rely on standard web standards (Request/Response, Headers, SQL), minimising proprietary lock-in.

### Requirements Coverage Validation ✅

**Functional Requirements Coverage:**
-   **Multi-Tenancy:** Covered by Middleware + `tenants` table.
-   **Security:** Covered by RLS Policies on `appointments` table.
-   **Performance:** Covered by Next.js Server Components (LCP < 1s).
-   **Paiements:** Handled by Stripe SDK (Server Side).

### Implementation Readiness Validation ✅

**Completeness:**
-   Schema SQL provided? Yes.
-   Folder Structure provided? Yes.
-   Naming conventions defined? Yes.
-   Costs validated? Yes (Free Tier strategy confirmed).

### Architecture Readiness Assessment

**Overall Status:** READY FOR IMPLEMENTATION
**Confidence Level:** HIGH
**First Priority:** Run `npx create-next-app` and set up Supabase project.

## Architecture Completion Summary

### Workflow Completion

**Architecture Decision Workflow:** COMPLETED ✅
**Total Steps Completed:** 8
**Date Completed:** 2026-01-24
**Document Location:** _bmad-output/planning-artifacts/architecture.md

### Final Architecture Deliverables

**📋 Complete Architecture Document**
-   All architectural decisions documented with specific versions
-   Implementation patterns ensuring AI agent consistency
-   Complete project structure with all files and directories
-   Requirements to architecture mapping
-   Validation confirming coherence and completeness

**🏗️ Implementation Ready Foundation**
-   **Stack:** Next.js 15, Supabase, Vercel Middleware
-   **Security:** RLS-First Approach
-   **Patterns:** Server Actions, Shadcn UI, React Query

### Implementation Handoff

**First Implementation Priority:**
```bash
npx create-next-app@latest coiffeur-v2 --typescript --tailwind --eslint
```

**Development Sequence:**
1.  Initialize project using documented starter template.
2.  Set up Supabase project and apply `schema.sql`.
3.  Implement Middleware for Subdomain Routing.
4.  Build `auth` flows (Login/Register).

### Quality Assurance Checklist

**✅ Architecture Coherence**
-   [x] All decisions work together without conflicts
-   [x] Technology choices are compatible
-   [x] Patterns support the architectural decisions

**✅ Implementation Readiness**
-   [x] Decisions are specific and actionable
-   [x] Patterns prevent agent conflicts
-   [x] Structure is complete and unambiguous

---

**Architecture Status:** READY FOR IMPLEMENTATION ✅
