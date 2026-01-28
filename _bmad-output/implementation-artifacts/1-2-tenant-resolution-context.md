# Story 1.2: Tenant Resolution & Context

## Story

As a **developer building features**,
I want **a utility to resolve the current tenant from the request**,
So that **all DB queries can be scoped to the correct salon**.

## Status

- [x] Task 1: Create tenant resolution utility
- [x] Task 2: Implement caching for tenant data
- [x] Task 3: Update `[domain]` layout to use tenant context

## Acceptance Criteria

**AC1:** Given a page component in `/app/[domain]/...`, when calling `getTenant(domain)`, then it returns the tenant record from DB (id, name, subdomain, etc.)

**AC2:** Given a non-existent subdomain, when calling `getTenant(domain)`, then it returns `null`.

**AC3:** Given multiple requests for the same tenant, when resolving data, then the database is only queried once per request (caching).

## Technical Notes

- Create `src/lib/tenant.ts` for resolution logic.
- Use `cache` from `react` for request-memoization.
- Query the `tenants` table by `subdomain`.
- If tenant is null, the layout should handle 404/redirect.

## Tasks

### Task 1: Create Tenant Utility

**File:** `src/lib/tenant.ts`

**Subtasks:**
- [x] 1.1 Implement `getTenant(subdomain: string)` function.
- [x] 1.2 Use Supabase admin or service role client if necessary (or standard client with RLS if public).
- [x] 1.3 Add type definitions for Tenant.

### Task 2: Implement Memoization

**Subtasks:**
- [x] 2.1 Wrap `getTenant` with React's `cache` for per-request memoization.

### Task 3: Layout Integration

**File:** `src/app/[domain]/layout.tsx`

**Subtasks:**
- [x] 3.1 Call `getTenant` in the server component.
- [x] 3.2 Handle the null case (not found).
- [x] 3.3 Pass tenant data to children via a provider or simple props.

## Definition of Done

- [x] `getTenant` utility is working and tested.
- [x] Cache prevents redundant DB calls.
- [x] Invalid tenants return null.
- [x] Tenant data is accessible in `[domain]` routes.

## Dev Agent Record

### Implementation Plan
- Create `src/lib/tenant.ts`.
- Implement `getTenant` with Supabase.
- Update `layout.tsx` to handle 404 for invalid tenants.

### File List
- `src/lib/tenant.ts`: Tenant resolution logic using Supabase.
- `src/lib/tenant.test.ts`: Unit tests for tenant resolution.
- `src/app/[domain]/layout.tsx`: Updated to handle tenant context.
- `src/app/[domain]/page.tsx`: Updated to display tenant data.

### Change Log
- 2026-01-24: Initialized Story 1.2.
- 2026-01-24: Implemented `getTenant` with React `cache` and Supabase.
- 2026-01-24: Integrated with `[domain]` layout and page.
- 2026-01-24: Verified with unit tests.

## Status

**Current Status:** done
**Next Story:** 1-3-rls-policies-enforcement
