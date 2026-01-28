# Story 2.2: Time Slot Selection

## Story

As a **client**,
I want **to see available time slots after selecting a service**,
So that **I can pick a convenient time**.

## Status

- [x] Task 1: Add availability logic/schema
- [x] Task 2: Build Date Picker component
- [x] Task 3: Implement Time Slot generation
- [x] Task 4: Integrate with landing page booking flow

## Acceptance Criteria

**AC1:** Given a client has selected a service, when the time slot picker is displayed, then only available slots are shown.

**AC2:** Slots are calculated based on opening hours minus existing bookings in the `appointments` table.

**AC3:** Previous days and past time slots for the current day are disabled/hidden.

**AC4:** The slot duration matches the duration of the selected service.

## Technical Notes

- Add `opening_hours` (JSONB) to the `tenants` table.
- Create a utility `getAvailableSlots(tenantId, date, serviceDuration)` in `src/lib/availability.ts`.
- Use `date-fns` for date manipulations.
- UI should follow the "Apple Style" design system (minimalist, smooth transitions).

## Tasks

### Task 1: Schema & Data

- [x] 1.1 Add `opening_hours` to `tenants` table (Migration).
- [x] 1.2 Update `sample-tenant.json` with opening hours.
- [x] 1.3 Update provisioning script to handle opening hours.

### Task 2: Availability Logic

- [x] 2.1 Implement `getAvailableSlots` helper.
- [x] 2.2 Fetch existing appointments for the selected date to filter slots.

### Task 3: Components

- [x] 3.1 Create `src/components/booking/DatePicker.tsx`.
- [x] 3.2 Create `src/components/booking/TimeSlotPicker.tsx`.
- [x] 3.3 Manage booking state (selected service, date, slot).

## Definition of Done

- [ ] Clients can select a date and time.
- [ ] Only real available slots are displayed.
- [ ] User experience is fluid and responsive.

## Dev Agent Record

### Implementation Plan
- Enhance schema for opening hours.
- Build the slot selection UI.
- Implement the availability algorithm.

### Change Log
- 2026-01-24: Initialized Story 2.2.
- 2026-01-24: Added `opening_hours` to `tenants` schema and provisioning flow.
- 2026-01-24: Fixed RLS infinite recursion bug by simplifying policies.
- 2026-01-24: Implemented `getAvailableSlots` logic and basic Date/Time components.
- 2026-01-24: Massive UI Polishing: Refined Hero, Cards, Modal and Pickers to "Grade A" Apple Style.
- 2026-01-24: Integrated BookingModal into the main landing page flow.
