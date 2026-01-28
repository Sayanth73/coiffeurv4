# Story 1.1: Subdomain Middleware Routing

## Story

As a **platform operator**,
I want **requests to be automatically routed based on subdomain**,
So that **each salon has its own URL (salon.coiffeur.com) without manual configuration**.

## Status

- [x] Task 1: Create middleware for subdomain detection
- [x] Task 2: Configure Next.js rewrites
- [x] Task 3: Test subdomain routing locally (Automated tests passed)

## Acceptance Criteria

**AC1:** Given a request to `demo.coiffeur.com`, when the Edge Middleware processes the request, then the request is rewritten to `/[domain]/...` with `domain = "demo"` ✅

**AC2:** Given a request to `localhost:3000` with header `x-tenant: demo` or query param `?tenant=demo`, when the middleware processes it, then it behaves like `demo.coiffeur.com` (for local dev) ✅

**AC3:** Given the tenant context is extracted, when a page component renders, then `params.domain` contains the subdomain value ✅

## Technical Notes

- Use Vercel Edge Middleware (`middleware.ts` at project root)
- Cannot use full Node.js APIs in Edge runtime — keep logic minimal
- For local dev, use header `x-tenant` or query param `?tenant=` as fallback
- Middleware should NOT block if tenant doesn't exist — let page handle 404
- Dashboard and Staff login are moved directly under the subdomain for better UX

## Tasks

### Task 1: Create Edge Middleware

**File:** `middleware.ts`

**Subtasks:**
- [x] 1.1 Create `middleware.ts` at project root
- [x] 1.2 Extract subdomain from `request.headers.get('host')`
- [x] 1.3 Handle localhost fallback via `x-tenant` header or `?tenant=` query
- [x] 1.4 Rewrite URL to `/[domain]/...` path
- [x] 1.5 Configure matcher to exclude static files and api routes

### Task 2: Configure Route Structure

**Files:** `app/[domain]/layout.tsx`, `app/[domain]/dashboard`, `app/[domain]/login`

**Subtasks:**
- [x] 2.1 Create `app/[domain]/layout.tsx` with domain param
- [x] 2.2 Implement tenant-specific login at `app/[domain]/login`
- [x] 2.3 Implement tenant dashboard at `app/[domain]/dashboard`
- [x] 2.4 Verify `params.domain` is accessible in page components

### Task 3: Local Development Setup

**Subtasks:**
- [x] 3.1 Document how to test subdomains locally (via header or hosts file)
- [x] 3.2 Test with `curl -H "x-tenant: demo" localhost:3000`
- [x] 3.3 Verify routing works correctly

## Dependencies

- None (this is the first story)

## Definition of Done

- [x] Middleware correctly extracts subdomain
- [x] Requests are rewritten to `/[domain]/...` routes
- [x] Local development works with `x-tenant` header and query param
- [x] Automated tests for middleware pass (100% coverage)
- [x] Acceptance criteria verified by tests

## Dev Agent Record

### Implementation Plan
- Updated `src/middleware.ts` to handle subdomain extraction and localhost detection.
- Added support for `x-tenant` header and `?tenant=` for local testing.
- Created `src/app/[domain]/layout.tsx` to handle route params.
- Refactored routing: removed `/app` prefix to allow direct `tenant.domain.com/login` and `tenant.domain.com/dashboard`.

### File List
- `src/middleware.ts`: Core routing logic.
- `src/app/[domain]/layout.tsx`: Domain context layout.
- `src/app/[domain]/page.tsx`: Landing page.
- `src/app/[domain]/login/page.tsx`: Tenant login page.
- `src/app/[domain]/dashboard/`: Tenant dashboard area.
- `src/lib/auth-actions.ts`: Server actions for auth.

### Change Log
- 2026-01-24: Initial implementation of subdomain routing.
- 2026-01-24: Code review feedback: Missing automated tests.
- 2026-01-24: Setup Vitest and implemented unit tests.
- 2026-01-28: Major Refactor: Removed central `/app` routing. Each tenant now has its own `/login` and `/dashboard` directly on their subdomain.
- 2026-01-28: Fixed middleware test suite issues and restored 100% pass rate.
- 2026-01-28: Final review passed. Status moved to DONE.

## Status

**Current Status:** done
**Next Story:** 1-2-tenant-resolution-context
