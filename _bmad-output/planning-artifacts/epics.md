---
stepsCompleted:
  - step-01-validate-prerequisites
  - step-02-design-epics
  - step-03-create-stories
  - step-04-final-validation
inputDocuments:
  - planning-artifacts/prd.md
  - planning-artifacts/architecture.md
  - planning-artifacts/ux-design-specification.md
  - project-context.md
---

# Coiffeur v2 - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for Coiffeur v2, decomposing the requirements from the PRD, UX Design, and Architecture requirements into implementable stories.

## Requirements Inventory

### Functional Requirements

| ID | Description |
|----|-------------|
| FR-01 | Client can authenticate via "Magic Link" or phone number verification (Guest Mode) |
| FR-02 | Salon Staff authenticate via Email/Password |
| FR-03 | Platform Admin can impersonate any salon account for support |
| FR-04 | System enforces strict data isolation (User can only query `where salon_id = X`) |
| FR-05 | Staff can view agenda in Day and Week modes |
| FR-06 | Staff can Create, Edit, Move, and Cancel appointments |
| FR-07 | Staff can create "Blockers" (breaks/holidays) |
| FR-08 | System provides visual feedback for new web bookings in real-time |
| FR-09 | Client can browse services and view real-time availability |
| FR-10 | Client can complete booking in < 4 clicks (Service → Time → Auth → Confirm) |
| FR-11 | System sends immediate SMS Confirmation |
| FR-12 | System sends SMS Reminder (Configurable H-24/H-2) |
| FR-13 | Staff can "Checkout" an appointment, selecting payment method (Cash, Terminal, Stripe) |
| FR-14 | System auto-decrements stock for sold products |
| FR-15 | Staff can generate "End of Day" report (Z-Ticket) with one click |
| FR-16 | Admin can provision a new tenant via JSON upload |
| FR-17 | System dynamically routes requests based on subdomain/domain |

### Non-Functional Requirements

| ID | Description |
|----|-------------|
| NFR-01 | **Performance:** LCP < 1s for Booking Widget on 4G |
| NFR-02 | **Mobile-First:** Admin Interface must be 100% usable on smartphones |
| NFR-03 | **Availability:** 99.9% uptime during business hours (Tue-Sat) |
| NFR-04 | **Security:** Automated isolation tests in CI/CD. Daily encrypted backups |

### Additional Requirements

**From Architecture:**
- Multi-tenancy via subdomain routing (Vercel Edge Middleware)
- Strict RLS on all Supabase tables
- Server Actions only (no API routes except webhooks)
- DB Schema already created: `tenants`, `profiles`, `services`, `appointments`

**From UX Design:**
- Dark mode by default ("Midnight Premium")
- Framer Motion animations (300ms)
- Touch targets min 44x44px
- Bottom tab navigation on mobile (dashboard)
- Skeleton loaders (no spinners)
- Custom components to build: `TimeSlotPicker`, `ServiceCard`, `AppointmentCard`, `BookingConfirmation`

**From Project Context:**
- Next.js 15 (App Router) + TypeScript strict
- Tailwind CSS 4 + Shadcn UI
- Supabase SSR (`@supabase/ssr`)
- Vercel Pro deployment

### FR Coverage Map

| FR | Epic | Description |
|----|------|-------------|
| FR-01 | Epic 2 | Auth client (Magic Link / Guest) |
| FR-02 | Epic 3 | Auth staff (Email/Password) |
| FR-03 | Epic 3 | Admin impersonation |
| FR-04 | Epic 1 | Data isolation (RLS) |
| FR-05 | Epic 3 | Agenda view |
| FR-06 | Epic 4 | CRUD appointments |
| FR-07 | Epic 4 | Create blockers |
| FR-08 | Epic 4 | Real-time feedback |
| FR-09 | Epic 2 | Browse services |
| FR-10 | Epic 2 | Booking < 4 clicks |
| FR-11 | Epic 2 | SMS confirmation |
| FR-12 | Epic 2 | SMS reminder |
| FR-13 | Epic 5 | Checkout |
| FR-14 | Epic 5 | Auto stock decrement |
| FR-15 | Epic 5 | Z-Ticket report |
| FR-16 | Epic 1 | Tenant provisioning |
| FR-17 | Epic 1 | Subdomain routing |

## Epic List

### Epic 1: Foundation & Multi-Tenancy

**Goal:** The system can route requests to the correct salon and isolate data between tenants.

**FRs covered:** FR-04, FR-16, FR-17

**User Outcome:** Platform admin can provision new salons, and each salon's data is completely isolated.

#### Story 1.1: Subdomain Middleware Routing

As a **platform operator**,
I want **requests to be automatically routed based on subdomain**,
So that **each salon has its own URL (salon.coiffeur.com) without manual configuration**.

**Acceptance Criteria:**

**Given** a request to `demo.coiffeur.com`
**When** the Edge Middleware processes the request
**Then** the request is rewritten to `/app/[domain]/...` with `domain = "demo"`
**And** the tenant context is available in the route params

#### Story 1.2: Tenant Resolution & Context

As a **developer building features**,
I want **a utility to resolve the current tenant from the request**,
So that **all DB queries can be scoped to the correct salon**.

**Acceptance Criteria:**

**Given** a page component in `/app/[domain]/...`
**When** calling `getTenant(domain)`
**Then** returns the tenant record from DB (id, name, primary_color, etc.)
**And** returns null if tenant doesn't exist (for 404 handling)

#### Story 1.3: RLS Policies Enforcement

As a **platform operator**,
I want **Row Level Security policies on all tables**,
So that **a user can never accidentally access another salon's data**.

**Acceptance Criteria:**

**Given** RLS policies are enabled on `appointments`, `services`, `profiles`
**When** a query is made without `tenant_id` filter
**Then** Supabase rejects or returns empty (depending on policy)
**And** with correct `tenant_id`, only that tenant's rows are returned

#### Story 1.4: Tenant Provisioning (JSON Upload)

As a **platform admin**,
I want **to create a new tenant by uploading a JSON config**,
So that **I can onboard a new salon in under 5 minutes**.

**Acceptance Criteria:**

**Given** a JSON file with `{ name, subdomain, primary_color, logo_url, opening_hours }`
**When** the admin uploads via CLI or admin script
**Then** a new row is inserted in `tenants` table
**And** the subdomain becomes immediately routable

---

### Epic 2: Client Booking Experience

**Goal:** A client can book an appointment in under 30 seconds on mobile, receive SMS confirmation and reminder.

**FRs covered:** FR-01, FR-09, FR-10, FR-11, FR-12

**User Outcome:** Clients can discover services, see real-time availability, book in 3 taps, and receive SMS confirmation + reminder.

#### Story 2.1: Service List Display

As a **client**,
I want **to see all available services with prices and durations**,
So that **I can choose the service I need**.

**Acceptance Criteria:**

**Given** a client opens the salon booking page
**When** the page loads
**Then** all active services are displayed with name, price, and duration
**And** services are fetched from the tenant's `services` table

#### Story 2.2: Time Slot Selection

As a **client**,
I want **to see available time slots after selecting a service**,
So that **I can pick a convenient time**.

**Acceptance Criteria:**

**Given** a client has selected a service
**When** the time slot picker is displayed
**Then** only available slots are shown (based on opening hours minus existing bookings)
**And** past slots and booked slots are disabled/hidden
**And** slot duration matches the selected service duration

#### Story 2.3: Guest Phone Number Entry

As a **client**,
I want **to just enter my phone number without creating an account**,
So that **I can book quickly without friction**.

**Acceptance Criteria:**

**Given** a client has selected a service and time slot
**When** prompted for contact info
**Then** only phone number field is required (no email, no password)
**And** phone number is validated for format
**And** client record is created/updated in `clients` table with phone as identifier

#### Story 2.4: Booking Confirmation Screen

As a **client**,
I want **to see a success animation after confirming my booking**,
So that **I know my appointment is confirmed**.

**Acceptance Criteria:**

**Given** a client taps "Confirm"
**When** the booking is saved
**Then** a success animation plays (check mark)
**And** booking summary is displayed (service, date, time, salon name)
**And** appointment is created in `appointments` table with status "confirmed"

#### Story 2.5: SMS Confirmation

As a **client**,
I want **to receive an SMS confirmation immediately after booking**,
So that **I have proof of my appointment**.

**Acceptance Criteria:**

**Given** a booking is confirmed
**When** the appointment is saved
**Then** an SMS is sent via Twilio to the client's phone
**And** SMS contains: salon name, service, date, time, salon address

#### Story 2.6: SMS Reminder

As a **client**,
I want **to receive a reminder SMS before my appointment**,
So that **I don't forget**.

**Acceptance Criteria:**

**Given** an appointment exists
**When** the reminder time is reached (configurable: H-24 or H-2)
**Then** an SMS reminder is sent via Twilio
**And** reminder contains: date, time, salon name

### Epic 3: Staff Authentication & Dashboard

**Goal:** Salon staff can log in and view their daily/weekly agenda.

**FRs covered:** FR-02, FR-03, FR-05

**User Outcome:** Staff can authenticate, view their schedule in day/week mode, and admin can impersonate for support.

#### Story 3.1: Staff Login (Email/Password)

As a **salon staff member**,
I want **to log in with my email and password**,
So that **I can access my dashboard securely**.

**Acceptance Criteria:**

**Given** a staff member has a registered account
**When** they enter correct email/password
**Then** they are redirected to the dashboard
**And** session is created via Supabase Auth
**And** incorrect credentials show an error message

#### Story 3.2: Day View Agenda

As a **salon staff member**,
I want **to see all my appointments for today in a list**,
So that **I know who's coming and when**.

**Acceptance Criteria:**

**Given** a staff member is logged in
**When** they view the dashboard
**Then** today's appointments are displayed in chronological order
**And** each appointment shows: client name/phone, service, time, status
**And** current time indicator helps track the day

#### Story 3.3: Week View Agenda

As a **salon staff member**,
I want **to switch to a week view**,
So that **I can see my schedule for the coming days**.

**Acceptance Criteria:**

**Given** a staff member is on the dashboard
**When** they toggle to week view
**Then** appointments for the current week are displayed
**And** each day shows appointment count or summary
**And** tapping a day navigates to that day's detail view

#### Story 3.4: Admin Impersonation

As a **platform admin**,
I want **to view the dashboard as any salon**,
So that **I can help with support issues**.

**Acceptance Criteria:**

**Given** an admin is logged in to the platform admin panel
**When** they select "Impersonate" on a tenant
**Then** they see the dashboard exactly as the salon owner would
**And** an indicator shows they are in impersonation mode
**And** they can exit back to admin panel

### Epic 4: Appointment Management

**Goal:** Staff can fully manage their agenda including appointments and blockers.

**FRs covered:** FR-06, FR-07, FR-08

**User Outcome:** Staff can create, edit, move, cancel appointments, add breaks/holidays, and see new bookings in real-time.

#### Story 4.1: Create Appointment Manually

As a **salon staff member**,
I want **to create an appointment directly from the dashboard**,
So that **I can book clients who call or walk in**.

**Acceptance Criteria:**

**Given** staff is on the dashboard
**When** they tap "New Appointment"
**Then** they can select service, date, time, and enter client phone
**And** appointment is created in the database
**And** SMS confirmation is sent to client (optional toggle)

#### Story 4.2: Edit Appointment

As a **salon staff member**,
I want **to modify an existing appointment**,
So that **I can reschedule or change services**.

**Acceptance Criteria:**

**Given** an appointment exists
**When** staff taps on it and selects "Edit"
**Then** they can change service, date, or time
**And** changes are saved to the database
**And** client receives SMS notification of the change (optional)

#### Story 4.3: Cancel Appointment

As a **salon staff member**,
I want **to cancel an appointment**,
So that **I can handle no-shows or client cancellations**.

**Acceptance Criteria:**

**Given** an appointment exists
**When** staff selects "Cancel"
**Then** appointment status changes to "cancelled"
**And** option to send SMS notification to client
**And** time slot becomes available again for booking

#### Story 4.4: Create Blocker

As a **salon staff member**,
I want **to block time slots**,
So that **I can mark lunch breaks, holidays, or personal time**.

**Acceptance Criteria:**

**Given** staff is on the dashboard
**When** they tap "Add Blocker"
**Then** they can select start time, end time, and optional label
**And** blocker is saved and prevents bookings during that time
**And** blockers appear visually distinct from appointments

#### Story 4.5: Real-Time Booking Notifications

As a **salon staff member**,
I want **to see new online bookings appear instantly**,
So that **I'm always aware of my updated schedule**.

**Acceptance Criteria:**

**Given** staff has the dashboard open
**When** a client books online
**Then** the new appointment appears without page refresh
**And** a subtle notification/sound indicates new booking
**And** uses Supabase Realtime subscriptions

### Epic 5: Checkout & POS

**Goal:** Staff can check out appointments and close their day with one click.

**FRs covered:** FR-13, FR-14, FR-15

**User Outcome:** Staff can record payments, stock automatically decrements, and end-of-day report generates instantly.

#### Story 5.1: Appointment Checkout

As a **salon staff member**,
I want **to mark an appointment as complete and record payment**,
So that **I can track revenue and close out clients**.

**Acceptance Criteria:**

**Given** an appointment is in progress or completed
**When** staff taps "Checkout"
**Then** they see the service total
**And** can select payment method (Cash or Card)
**And** appointment status changes to "completed"
**And** transaction is recorded in `transactions` table

#### Story 5.2: Auto Stock Decrement

As a **salon staff member**,
I want **stock to automatically decrease when I sell a product**,
So that **inventory is always accurate**.

**Acceptance Criteria:**

**Given** a checkout includes products
**When** checkout is confirmed
**Then** product quantities are decremented in `products` table
**And** low stock alert triggers if quantity falls below threshold

#### Story 5.3: Z-Ticket End of Day Report

As a **salon staff member**,
I want **to generate a daily summary report with one click**,
So that **I can close my cash register and know my totals**.

**Acceptance Criteria:**

**Given** staff wants to close the day
**When** they tap "End of Day Report"
**Then** report shows: total revenue, cash total, card total, appointment count
**And** report can be viewed on screen
**And** optionally saved/exported
