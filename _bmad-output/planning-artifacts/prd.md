---
stepsCompleted:
  - step-01-init
  - step-02-discovery
  - step-03-success
  - step-04-journeys
  - step-05-domain
  - step-06-innovation
  - step-07-project-type
  - step-08-scoping
  - step-09-functional
  - step-10-nonfunctional
  - step-11-polish
inputDocuments:
  - /Users/sayanth/Desktop/coiffeur v2/_bmad-output/analysis/brainstorming-session-2026-01-24.md
workflowType: prd
classification:
  projectType: saas_b2b
  domain: beauty_wellness
  complexity: Medium
  projectContext: Greenfield
---

# Product Requirements Document - Coiffeur v2

**Author:** Sayanth
**Date:** 2026-01-24
**Status:** Approved

## 1. Executive Summary

**Coiffeur v2** is a B2B SaaS designed to modernize hair salons without the complexity of traditional ERPs. 

**The Vision:** Provide a "Business OS" disguised as a premium booking site. We solve the technical friction via a "Concierge" onboarding model (Service-as-Software) and improve salon profitability through the "One-Click Chain Reaction" (where one action updates stock, revenue, and loyalty instantly).

**Key Differentiator:** While competitors sell complex tools, we sell peace of mind. The salon owner feels like they are upgrading their brand (Custom Domain), not just buying software.

---

## 2. Success Criteria

### User Success (The Salon)
*   **Ownership:** The barber feels they own their brand (Custom Domain, Logo).
*   **Efficiency:** Saves 30 min/day by eliminating manual appointment management.
*   **Profitability:** Reduces No-Show rate by 50% via automated SMS reminders.

### Business Success (The Platform)
*   **Scalability:** New client deployment costs < €5 (human + infra) and takes < 10 mins.
*   **Retention:** Daily usage of the dashboard for operations (not just bookings).
*   **Conversion:** Visitor to Booking conversion rate > 20% on mobile.

### Technical Success
*   **Performance:** Green Core Web Vitals for all tenant subdomains (Critical for local SEO).
*   **Security:** Strict data isolation between tenants via RLS (Row Level Security).
*   **Reliability:** 99.9% availability during business hours.

---

## 3. Product Scope & Roadmap

### Phase 1: MVP - The "Concierge" (4 Weeks)
*Target: First 10 Salons. Goal: Prove Value.*

*   **Philosophy:** "Service-as-Software". We handle the makeup; they get the result.
*   **Core Features:**
    *   Multi-tenant Next.js Architecture.
    *   Mobile-first Booking Widget (< 1s load).
    *   Basic Admin Dashboard (Calendar, POS).
    *   Automated SMS Reminders.
    *   Manual "Concierge" Config (JSON) for deployments.

### Phase 2: Growth - The "SaaS" Shift
*Target: 100 Salons. Goal: Automation.*

*   **Admin Maker:** Self-serve Onboarding/Configuration UI for owners.
*   **Stripe Billing:** Automated subscription collection.
*   **Loyalty V1:** Integrated points system.

### Phase 3: Vision - The "Business OS"
*Target: Scale. Goal: Ecosystem.*

*   **Full ERP:** Inventory supplier management, Staff payroll, Marketing automation.

---

## 4. User Journeys

### Marco (The Barber & Business Owner)
**Start:** Passionate but overwhelmed by Admin. Drowns in DMs.
**Journey:**
1.  **Morning:** Checks iPad Dashboard. Sees full agenda confirmed by SMS. Peace of mind.
2.  **Service:** Sells a shampoo. Scans it. Stock -1, Revenue +15€.
3.  **Evening:** Hits **"One-Click Close"**. Daily reports generated instantly. Goes home early.
**End:** Feels like a "Pro" Pilot of his salon.

### Thomas (The "I Need a Cut Now" Client)
**Start:** Impulsive, hates calling. Needs a cut for tomorrow.
**Journey:**
1.  **Trigger:** 11 PM on Instagram. Clicks link.
2.  **Booking:** "Fade Cut" -> "10am" -> "Confirm". **No Login Required**. Done in 30s.
3.  **Save:** SMS Reminder at 8am saves him from forgetting.
**End:** Becomes a loyal regular because it's "So easy".

### Sayanth (The Platform Operator)
**Start:** Needs to manage 50 salons alone.
**Journey:**
1.  **New Client:** Receives signed quote.
2.  **Deploy:** Creates `salon-name.json` with colors/logo. Pushes code.
3.  **Result:** Site live in 5 mins with SSL and isolation.
**End:** Scales purely via code, not support staff.

---

## 5. Functional Requirements (The Contract)

### 1. Authentication & Security
*   **FR-01:** Client can authenticate via "Magic Link" or simple phone number verification (Guest Mode).
*   **FR-02:** Salon Staff authenticate via Email/Password.
*   **FR-03:** Platform Admin can impersonate any salon account for support.
*   **FR-04:** System enforces strict data isolation (User can only query `where salon_id = X`).

### 2. Agenda Management (Back-Office)
*   **FR-05:** Staff can view agenda in Day and Week modes.
*   **FR-06:** Staff can Create, Edit, Move, and Cancel appointments.
*   **FR-07:** Staff can create "Blockers" (breaks/holidays).
*   **FR-08:** System provides visual feedback for new web bookings in real-time.

### 3. Booking Widget (Front-End)
*   **FR-09:** Client can browse services and view real-time availability.
*   **FR-10:** Client can complete booking in < 4 clicks (Service -> Time -> Auth -> Confirm).
*   **FR-11:** System sends immediate SMS Confirmation.
*   **FR-12:** System sends SMS Reminder (Configurable H-24/H-2).

### 4. POS & Business OS
*   **FR-13:** Staff can "Checkout" an appointment, selecting payment method (Cash, Terminal, Stripe).
*   **FR-14:** System auto-decrements stock for sold products.
*   **FR-15:** Staff can generate "End of Day" report (Z-Ticket) with one click.

### 5. Platform Ops
*   **FR-16:** Admin can provision a new tenant via JSON upload.
*   **FR-17:** System dynamically routes requests based on subdomain/domain.

---

## 6. Non-Functional Requirements (Quality)

*   **Performance:** LCP < 1s for the Booking Widget on 4G.
*   **Mobile-First:** Admin Interface must be 100% usable on smartphones.
*   **Availability:** 99.9% uptime during business hours (Tue-Sat).
*   **Security:** Automated isolation tests in CI/CD. Daily encrypted backups.

---

## 7. Domain & Technical Specifications

### Architecture & SaaS Logic
*   **Multi-Tenancy:** Single Logical Database with Row Level Security (RLS).
*   **Hybrid Payments:** Support for both Online (Stripe) and Offline (Cash recording) flows.
*   **Tech Stack:** Next.js (App), Supabase (DB/Auth), Vercel (Hosting), Twilio (SMS).

### Compliance
*   **GDPR:** Data Processor role. "Right to be forgotten" feature required.
*   **Finance:** No holding of funds. Stripe Connect splits payments at source.

---

## 8. Glossary

| Term | Definition |
| :--- | :--- |
| **Business OS** | A central operating system for the salon that handles appointment, stock, and basic math invisibly behind a simple UI. |
| **Concierge Onboarding** | Our service model where the platform admin manually configures the JSON settings for the client, removing technical friction. |
| **Magic Link** | A passwordless login method where the user clicks a unique, one-time link sent by email or SMS to authenticate. |
| **Multi-Tenancy** | Architecture where a single software instance serves multiple customers (Tenants), keeping their data invisible to each other. |
| **RLS (Row Level Security)** | A database security feature ensuring a user can only query data rows that match their specific Tenant ID. |
| **Stripe Connect** | Fintech infrastructure allowing the platform to route payments directly to the Salon's account while automatically taking a fee. |
| **Tenant** | A specific Salon customer using the platform. Each tenant thinks they have their own dedicated software. |
