# Story 1.4: Tenant Provisioning via JSON Upload

## Story

As a **platform administrator**,
I want **to provision new salons by uploading a JSON configuration**,
So that **I can quickly set up demonstration or production environments**.

## Status

- [x] Task 1: Create local provisioning script
- [x] Task 2: Implement tenant creation logic
- [x] Task 3: Support sample data (services, staff)
- [x] Task 4: Document usage

## Acceptance Criteria

**AC1:** Given a valid JSON file with salon details (name, slug, color, etc.)
**When** the provisioning script is executed
**Then** a new record is created in the `tenants` table.

**AC2:** Given a JSON file that also contains services and staff
**When** the script is executed
**Then** the corresponding records are created in `services` and `profiles` tables.

**AC3:** Given a slug that already exists
**When** the script is executed
**Then** it updates the existing record instead of failing (upsert).

## Technical Notes

- Create a Node.js script in `scripts/provision-tenant.ts`.
- Use the Supabase Service Role Key for bypass RLS during provisioning.
- Use `zod` for JSON validation (if available).
- The script should be runnable via `npm run provision`.

## Tasks

### Task 1: Script Environment

- [ ] 1.1 Create `scripts/provision-tenant.ts`.
- [ ] 1.2 Setup Supabase client with `SERVICE_ROLE_KEY`.

### Task 2: Core Logic

- [ ] 2.1 Implement tenant upsert.
- [ ] 2.2 Implement service and staff creation logic.
- [ ] 2.3 Add error handling and logging.

### Task 3: Sample Data

- [ ] 3.1 Create a `data/sample-tenant.json` file.

## Definition of Done

- [x] New salons can be created via script.
- [x] Script handles upserts correctly.
- [x] Sample data for services/staff is supported.
- [x] Success/Error messages are clear.

## Dev Agent Record

### Implementation Plan
- Create the provisioning script.
- Define a sample JSON structure.
- Verify by checking DB records.

### File List
- `scripts/provision-tenant.ts`: Idempotent provisioning script.
- `data/sample-tenant.json`: Sample configuration for test salons.
- `supabase/migrations/20240124000002_service_constraints.sql`: DB constraint for upsert support.

### Change Log
- 2026-01-24: Initialized Story 1.4.
- 2026-01-24: Developed TypeScript provisioning script using Supabase Service Role.
- 2026-01-24: Added sample JSON data for "Barbier de Sevran".
- 2026-01-24: Integrated script into `package.json` (`npm run provision`).

## Status

**Current Status:** done
**Next Story:** 2-1-landing-page-theming (Epic 2)
