# Story 2.1: Service List Display & Premium Landing Page

## Story

As a **client**,
I want **to see all available services with prices and durations on a premium landing page**,
So that **I can choose the service I need in a high-end environment**.

## Status

- [x] Task 1: Create Service List component
- [x] Task 2: Implement "Apple Style" design for Landing Page
- [x] Task 3: Add scroll animations and fade-ins
- [x] Task 4: Integrate real-time service data from Supabase

## Acceptance Criteria

**AC1:** Given a client opens the salon booking page, when the page loads, then all active services are displayed with name, price, and duration.

**AC2:** Given the landing page, when scrolling, then elements fade-in or animate smoothly (Apple-inspired).

**AC3:** Given the tenant's primary color, when branding elements are rendered, then they use that color consistently.

**AC4:** Services are fetched from the tenant's `services` table in Supabase.

## Technical Notes

- Use `framer-motion` for animations.
- Implement a dark-mode focused, minimalist "Apple Style" design.
- Use `getTenant` (cached) and a new `getServices(tenantId)` helper.
- Mobile-first responsive design is mandatory.

## Tasks

### Task 1: Data Fetching

- [ ] 1.1 Create `getServices(tenantId)` in `src/lib/tenant.ts`.
- [ ] 1.2 Ensure services are filtered by `is_active = true`.

### Task 2: Components

- [ ] 2.1 Create `src/components/landing/Hero.tsx` (Premium intro).
- [ ] 2.2 Create `src/components/landing/ServiceList.tsx` (Grid/List of services).
- [ ] 2.3 Create `src/components/landing/ServiceCard.tsx` (Individual service item).

### Task 3: Styling & Animation

- [ ] 3.1 Implement "Glassmorphism" effect for cards.
- [ ] 3.2 Add `framer-motion` variants for entrance animations.

## Definition of Done

- [x] Landing page is visually "WOW" (Apple Style).
- [x] Services are real and fetched from DB.
- [x] Animations are smooth and performant.
- [x] Page is fully responsive.

## Dev Agent Record

### Implementation Plan
- Fetch services in the domain page.
- Build high-end UI components.
- Apply motion effects.

### File List
- `src/components/landing/Hero.tsx`: High-end hero section.
- `src/components/landing/ServiceList.tsx`: Dynamic service collection.
- `src/components/landing/ServiceCard.tsx`: Individual animated service card.
- `src/app/[domain]/page.tsx`: Rewritten with premium aesthetic.
- `src/lib/tenant.ts`: Added `getServices` helper.

### Change Log
- 2026-01-24: Initialized Story 2.1.
- 2026-01-24: Implemented `getServices` data fetcher.
- 2026-01-24: Created premium UI components with Framer Motion.
- 2026-01-24: Finalized "Apple Style" design for landing page.

## Status

**Current Status:** done
**Next Story:** 2-2-time-slot-selection
