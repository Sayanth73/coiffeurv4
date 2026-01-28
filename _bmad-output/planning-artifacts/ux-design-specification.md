---
stepsCompleted:
  - step-01-init
  - step-02-discovery
  - step-03-core-experience
  - step-04-emotional-response
  - step-05-inspiration
  - step-06-design-system
  - step-07-defining-experience
  - step-08-visual-foundation
  - step-09-design-directions
  - step-10-user-journeys
  - step-11-component-strategy
  - step-12-ux-patterns
  - step-13-responsive-accessibility
  - step-14-complete
inputDocuments:
  - planning-artifacts/prd.md
  - project-context.md
---

# UX Design Specification Coiffeur v2

**Author:** say
**Date:** 2026-01-24

---

<!-- UX design content will be appended sequentially through collaborative workflow steps -->

## Executive Summary

### Project Vision

Coiffeur v2 aims to be a "Business OS" for hair salons, concealed within a premium, high-performance booking website. The core philosophy is "Service-as-Software" (Concierge model), removing technical barriers for salon owners while providing powerful automation ("One-Click Chain Reaction") to boost profitability and efficiency. The goal is to make salon owners feel they have upgraded their brand with a custom, professional digital presence, not just purchased utility software.

### Target Users

1.  **Marco (The Barber/Owner):** A passionate craftsman overwhelmed by administrative tasks. He operates primarily on mobile/tablet, values aesthetics, and needs tools that make him feel in control and professional without technical friction.
2.  **Thomas (The Client):** An impulsive, mobile-first user who values speed and convenience. He wants to book a cut instantly (often late at night) without navigating complex login flows or slow interfaces.
3.  **Sayanth (The Platform Operator):** Needs a scalable, code-driven way to deploy and manage multiple "tenants" with strict data isolation and minimal manual overhead.

### Key Design Challenges

1.  **Speed vs. Luxury:** Achieving a sub-1-second load time and a friction-free booking flow (< 4 clicks) while maintaining a rich, premium "Apple-like" aesthetic with animations and glassmorphism.
2.  **Mobile-First Density:** Designing the Staff Dashboard (Agenda & POS) to be fully functional and efficient on smartphone screens, accommodating fat-finger interactions and potentially distracted usage (wet hands, busy environment).
3.  **Trust without Friction:** establishing user trust and reducing no-shows in a "Guest Mode" / "Magic Link" booking flow without imposing the friction of traditional account creation.

### Design Opportunities

1.  **Tactile Micro-Interactions:** Leaping beyond standard web forms to use satisfying, app-like gestures and haptic-style visual feedback (e.g., for selecting time slots or completing a checkout) to reinforce the premium feel.
2.  **Context-Aware Interfaces for Staff:** Designing the dashboard to surface only the most relevant actions based on time/context (e.g., "Next Appointment" view vs. "End of Day" reporting) to reduce cognitive load.
3.  **Visual Brand Ownership:** Ensuring the white-labeling is deep enough that the booking widget feels like a seamless extension of the salon's physical brand identity.

## Core User Experience

### Defining Experience

The core experience centers on **frictionless speed** wrapped in **premium aesthetics**.
*   **For the Client (Thomas):** It is the "30-second booking". The ability to secure a haircut appointment impulsively, on mobile, late at night, without the mental burden of creating an account or navigating a complex portal.
*   **For the Barber (Marco):** It is the "glanceable control". The ability to instantly understand the day's flow and perform complex business logic (checkout, inventory stock) with a single tap, treating the software as an invisible assistant rather than a tool to be managed.

### Platform Strategy

*   **Platform:** Progressive Web App (PWA) / Mobile-First Web. No native app download required (reduces friction).
*   **Primary Input:** Touch. Interfaces must use large touch targets (min 44px), swipe gestures for navigation (calendar), and avoid dependency on hover states.
*   **Constraints:** Must perform flawlessly on 4G networks (lightweight bundles) and support offline mode for critical POS functions (in case of salon wifi drop).

### Effortless Interactions

1.  **Guest Booking Flow:** Eliminate the "Create Account" wall. Use phone number + OTP (One Time Password) or simple "Magic Link" for authentication *during* the booking flow, not before.
2.  **One-Tap Checkout:** Pre-calculate totals. Allow the barber to close an appointment and record cash payment in literally one tap.
3.  **Smart Defaults:** The booking calendar should default to "Next Available" slots rather than an empty grid, reducing decision fatigue for the client.

### Critical Success Moments

1.  **The "Confirmed" Feedback:** The instant visual and haptic feedback (plus SMS) after clicking "Book". This is the moment trust is established.
2.  **The "No-Show" Prevention:** The automated SMS reminder 2 hours before. If this fails, the system fails its ROI promise to Marco.
3.  **The End-of-Day Close:** The moment Marco hits "Close Day" and gets a clear, green summary screen. If this is complex or throws errors, he feels lack of control.

### Experience Principles

1.  **Speed is Trust:** In a guest-checkout model, speed proves competence. Any lag induces doubt.
2.  **Invisible Admin:** Marco should never "administer" the software; he should only "operate" his salon. Configuration should be hidden or handled by the Concierge.
3.  **App-Like Feel:** Even though it's a website, page transitions, modal openings, and button presses must feel weighted and native (using Framer Motion) to justify the "Premium" positioning.

## Desired Emotional Response

### Primary Emotional Goals

*   **For the Client (Thomas):** **Sophistication & Ease**. He should feel cool just by using the booking link. It shouldn't feel like a chore; it should feel like a premium interaction.
*   **For the Barber (Marco):** **Mastery & Calm**. He should feel like a pilot in a high-tech cockpit—everything is clear, nothing is cluttered, and he is completely in control without effort.

### Emotional Journey Mapping

*   **Discovery (First Glance):** *Intrigue & Quality*. "Wow, this shop is legit. The site looks better than most apps I use."
*   **Action (Booking/Checkout):** *Flow*. No friction. "I tap, it responds." A feeling of fluidity.
*   **Completion (Booked/Paid):** *Satisfaction*. A subtle haptic or visual confirmation that feels "complete."
*   **Error/Edge Case:** *Reassurance*. If a network fails, the app shouldn't panic. It should quietly say "Saved locally, syncing soon."

### Micro-Emotions

*   **Trust vs. Skepticism:** The premium design builds unconscious trust. "If they care this much about their booking site, they care about my haircut."
*   **Delight vs. Satisfaction:** Small animations (micro-interactions) turn basic satisfaction (it worked) into delight (it felt good to work).

### Design Implications

*   *Sophistication* → Use dark mode, heavy use of whitespace, and subtle gradients (Apple style).
*   *Calm* → Hide all non-essential admin features until requested.
*   *Flow* → Use `Framer Motion` for page transitions so contexts morph into each other rather than hard-cutting.

### Emotional Design Principles

1.  **Confidence through Clarity:** Every screen must have one primary action. Ambiguity creates anxiety.
2.  **Delight through Motion:** Transition nothing instantly. Use meaningful motion to explain changes in state.
3.  **Trust through Aesthetics:** The visual polish is the first functional requirement. It proves reliability before the user clicks anything.

## UX Pattern Analysis & Inspiration

### Inspiring Products Analysis

| Product | What They Do Well |
|---------|-------------------|
| **Apple.com (Store)** | Fluid scroll transitions, heavy use of black/white, clean typography, one CTA per screen. The "glide" feeling when moving between sections. |
| **Linear (Project Management)** | Premium dark mode, ultra-fast animations, instant visual feedback. The "snappiness" sensation (everything responds immediately). |
| **Stripe Checkout** | The fastest payment flow on the market. Inline validation, no page reloads, trust through design. |
| **Cal.com / Calendly** | Booking in 3 clicks. User sees available slots immediately, zero friction. |

### Transferable UX Patterns

**Navigation Patterns:**
*   Single vertical scroll (One-Page) for client booking widget → Avoids complex navigation.
*   Bottom tab navigation for Barber Dashboard (like a native mobile app).

**Interaction Patterns:**
*   **Skeleton loaders** (like Linear) instead of spinners → Creates the impression that content is "arriving" rather than waiting.
*   **Optimistic UI** (like Stripe) → Show "Booked!" before server confirmation for instant feedback.

**Visual Patterns:**
*   Very subtle gradients (Apple style) on backgrounds.
*   `Lucide` icons in thin outline style for a clean look.

### Anti-Patterns to Avoid

*   ❌ **Intrusive popups** (confirmations like "Are you sure?") → Break the flow.
*   ❌ **Multi-page forms** → Kill conversion rates.
*   ❌ **Loud bright colors** (aggressive red/green) → Not premium.
*   ❌ **Hover-only effects** → Useless on mobile (touch-first approach).

### Design Inspiration Strategy

| Category | Strategy |
|----------|----------|
| **Adopt** | Framer Motion transitions (glide), Skeleton loaders, Dark mode by default |
| **Adapt** | Simplified Calendly flow (3 screens max: Service → Slot → Confirmation) |
| **Avoid** | Anything that looks like a classic "admin panel" (Excel grids, buttons everywhere) |

## Design System Foundation

### Design System Choice

*   **CSS Framework:** Tailwind CSS 4
*   **Component Library:** Shadcn UI (components copied into project, not an npm dependency)
*   **Animations:** Framer Motion
*   **Icons:** Lucide React (thin outline style)

### Rationale for Selection

1.  **Total Customization:** Shadcn components are not "locked" — they are copied directly into our codebase and modified freely.
2.  **Minimalist Aesthetic:** Shadcn has a style very close to Apple/Linear by default, aligning with our premium vision.
3.  **Development Speed:** Pre-built components for dialogs, dropdowns, forms, etc. eliminate boilerplate work.
4.  **Accessibility:** Shadcn is built on Radix UI primitives, which handle a11y (keyboard navigation, screen readers) correctly.
5.  **Tailwind Synergy:** Shadcn is designed for Tailwind, ensuring seamless integration without class conflicts.

### Implementation Approach

1.  **Initialize Shadcn:** Run `npx shadcn@latest init` and configure for dark mode.
2.  **Add Components On-Demand:** Use `npx shadcn@latest add [component]` as needed (Button, Dialog, Calendar, etc.).
3.  **Custom Components:** Build booking-specific components (TimeSlotPicker, ServiceCard) using Shadcn primitives as base.

### Customization Strategy

*   **Color Palette:** Dark mode by default. Primary accent color TBD (likely a muted gold or cool blue).
*   **Typography:** `Inter` or `Outfit` from Google Fonts (clean, Apple-like sans-serif).
*   **Border Radius:** Large (16px) for a soft, modern feel.
*   **Spacing:** Generous whitespace (min 24px between sections) to avoid cluttered look.
*   **Animations:** All transitions managed via Framer Motion for consistent, weighted motion.

## Defining Experience

### The Signature Interaction

> **"Tap 3 times, you're booked."**
> *(Service → Slot → Confirm)*

*   **For the Client:** "I pick a cut, I see available slots, I confirm. 3 taps."
*   **For the Barber:** "I see my next client, I tap 'Done', it's cashed out."

### User Mental Model

*   **Client thinks:** "I open the link, I book like on Uber Eats."
*   **Barber thinks:** "I manage my schedule like a task list."

### Success Criteria

| Metric | Target |
|--------|--------|
| Booking time (Client) | < 30 seconds |
| Clicks to checkout (Barber) | ≤ 2 clicks |
| Cognitive load | No ambiguous decisions |

### UX Patterns

**Established (no education needed):**
*   Slot selection = calendar grid (like Cal.com)
*   Confirmation = green button + check animation

**Novel (our twist):**
*   No "Create Account" before booking (Guest-first)
*   OTP via SMS instead of password

### Experience Mechanics (Client Flow)

| Step | User Action | System Response |
|------|-------------|-----------------|
| 1. Initiation | Opens salon link | Shows services + **dynamically calculated available slots** based on barber's hours |
| 2. Service Selection | Taps "Men's Haircut - €25" | Scrolls to time slots **filtered by service duration** |
| 3. Slot Selection | Taps on a **genuinely available** slot | Shows confirmation modal |
| 4. Confirmation | Enters phone number + taps "Confirm" | Check animation + SMS sent |
| 5. Post-Booking | Closes browser | SMS reminder 2h before |

**Key Principle:** Clients only see slots that are **actually available** — calculated dynamically from the barber's configured working hours minus already booked appointments.

## Visual Design Foundation

### Color System

**Platform Colors (Fixed):**

| Token | Value | Usage |
|-------|-------|-------|
| `--background` | `#0A0A0B` | Main background (deep black) |
| `--foreground` | `#FAFAFA` | Primary text (off-white) |
| `--muted` | `#27272A` | Secondary backgrounds, cards |
| `--success` | `#22C55E` | Confirmations, success states |
| `--destructive` | `#EF4444` | Errors, cancellations |
| `--border` | `#27272A` | Subtle borders |

**White-Label Colors (Per Tenant):**

| Token | Source | Example |
|-------|--------|---------|
| `--accent` | `tenant.primary_color` | Each salon chooses their brand color |
| `--accent-foreground` | Auto-calculated | White or black based on accent contrast |

*Dark mode is the default. Light mode available as option.*

### Typography System

| Element | Font | Size | Weight |
|---------|------|------|--------|
| H1 (Titles) | Inter | 36px | 700 (Bold) |
| H2 (Sections) | Inter | 24px | 600 (Semibold) |
| Body | Inter | 16px | 400 (Regular) |
| Small/Caption | Inter | 14px | 400 |
| Button | Inter | 16px | 500 (Medium) |

*Line-height: 1.5 for body, 1.2 for headings.*

### Spacing & Layout Foundation

| Token | Value | Usage |
|-------|-------|-------|
| `--space-xs` | 4px | Internal gaps |
| `--space-sm` | 8px | Between close elements |
| `--space-md` | 16px | Standard padding |
| `--space-lg` | 24px | Section separation |
| `--space-xl` | 48px | Major margins |

*Border-radius: 12px for cards, 8px for buttons.*

### Accessibility Considerations

- **Contrast Ratio:** Minimum 4.5:1 (WCAG AA compliant)
- **Touch Targets:** Minimum 44x44px for all interactive elements
- **Focus States:** Visible focus rings on all interactive elements
- **Font Sizing:** Base 16px, scalable with user preferences

## Design Direction Decision

### Chosen Direction: "Midnight Premium"

A refined dark mode aesthetic inspired by Apple, Linear, and Stripe — emphasizing clarity, speed, and premium feel.

### Key Visual Elements

| Element | Specification |
|---------|---------------|
| Background | `#0A0A0B` (deep black) |
| Card Background | `#18181B` (slightly elevated) |
| Card Border | `1px solid rgba(255,255,255,0.1)` (subtle) |
| Shadows | Very soft, no aggressive drop-shadows |
| Icons | Lucide React, thin outline style |
| Gradients | Subtle on headers, never flat |

### Animation Principles

- **Duration:** 300ms default
- **Easing:** ease-out for exits, ease-in-out for state changes
- **Library:** Framer Motion exclusively
- **Rule:** Never transition instantly — all state changes are animated

### Navigation Approach

| Platform | Pattern |
|----------|---------|
| Mobile (Client Booking) | Vertical scroll, single-page flow |
| Mobile (Barber Dashboard) | Bottom tab navigation (like native app) |
| Desktop (Dashboard) | Left sidebar + main content area |

### Design Rationale

1. **Aligned with Inspirations:** Matches Apple, Linear, Stripe aesthetic
2. **White-Label Ready:** Accent color is the only tenant-specific element
3. **Optimal for Context:** Dark mode suits evening/night booking sessions
4. **Performance-Friendly:** Minimal gradients and shadows = fast rendering

## User Journey Flows

### Journey 1: Client Quick Booking

```mermaid
flowchart TD
    A[Opens salon link] --> B[Sees service list]
    B --> C[Taps on a service]
    C --> D[Sees available slots]
    D --> E[Taps on a slot]
    E --> F[Confirmation modal]
    F --> G[Enters phone number]
    G --> H[Taps 'Confirm']
    H --> I[✅ Success animation]
    I --> J[SMS confirmation received]
    J --> K[SMS reminder 2h before]
```

**Key Points:**
- No account creation required (guest-first)
- Maximum 3 taps to confirmation
- Immediate feedback (animation + SMS)

### Journey 2: Barber Express Checkout

```mermaid
flowchart TD
    A[Opens Dashboard] --> B[Sees 'Next Appointment']
    B --> C[Client arrives, taps 'Start']
    C --> D[Haircut in progress...]
    D --> E[Taps 'Done']
    E --> F[Sees recap + amount]
    F --> G{Payment?}
    G -->|Cash| H[Taps 'Cash received']
    G -->|Card| I[External tap-to-pay]
    H --> J[✅ Appointment closed]
    I --> J
```

**Key Points:**
- 2 clicks to close a cash appointment
- Pre-calculated total, no manual entry
- Auto-return to "Next Appointment" view

### Journey 3: Barber Initial Setup (Onboarding)

```mermaid
flowchart TD
    A[Creates account via Concierge] --> B[Receives access link]
    B --> C[First login]
    C --> D[Wizard: Salon info]
    D --> E[Wizard: Opening hours]
    E --> F[Wizard: Add services]
    F --> G[Wizard: Choose accent color]
    G --> H[✅ Dashboard ready]
    H --> I[Booking link generated]
```

**Key Points:**
- Guided onboarding (wizard format)
- No complex configuration — essentials only
- Ready to receive bookings in < 5 minutes

### Journey Patterns

| Pattern | Usage |
|---------|-------|
| **Animated Confirmation** | Every important action (booking, checkout) |
| **Auto-Return** | After checkout → return to "Next Appointment" |
| **Progressive Disclosure** | Show only info relevant to current step |
| **Error Recovery** | Network error → "Saved locally, syncing soon" |

### Flow Optimization Principles

1. **Minimize Steps to Value:** Client books in 3 taps, barber closes in 2 clicks
2. **Reduce Cognitive Load:** One primary action per screen
3. **Provide Clear Feedback:** Animation + SMS for every booking confirmation
4. **Handle Errors Gracefully:** Optimistic UI with local fallback

## Component Strategy

### Design System Components (From Shadcn UI)

| Component | Usage in Coiffeur |
|-----------|-------------------|
| `Button` | All actions (Confirm, Cancel, etc.) |
| `Card` | Services, appointment recap |
| `Dialog` / `Modal` | Booking confirmation |
| `Input` | Phone number entry |
| `Calendar` | Base for date selection |
| `Tabs` | Dashboard mobile navigation |
| `Avatar` | Client/barber photo |
| `Badge` | Status indicators (Confirmed, In Progress, etc.) |
| `Skeleton` | Loading states |
| `Toast` | Success/error notifications |

### Custom Components (To Build)

| Component | Purpose | Priority |
|-----------|---------|----------|
| `TimeSlotPicker` | Time slot selection (button grid) | P0 - Critical |
| `ServiceCard` | Service card with price, duration, selection button | P0 - Critical |
| `AppointmentCard` | Appointment card with client, time, actions (Start/Done) | P0 - Critical |
| `BookingConfirmation` | Animated success screen with recap | P0 - Critical |
| `DayView` | Barber's day calendar view | P1 - Important |
| `BottomNav` | Mobile navigation (bottom tabs) | P1 - Important |
| `OnboardingWizard` | Multi-step wizard for initial setup | P2 - Nice-to-have |

### Component Specification: TimeSlotPicker

**Purpose:** Allow client to select an available time slot.

**Anatomy:**
- Button grid (3-4 columns)
- Each button = one slot (e.g., "14:00")
- States: `default`, `selected`, `disabled` (slot taken)

**Behavior:**
- Tap → selection + scroll to confirmation
- Past or taken slots = disabled (grayed out)

**Accessibility:**
- `role="listbox"` on container
- Keyboard navigation (arrow keys)

### Component Specification: ServiceCard

**Purpose:** Display a service with info and selection action.

**Anatomy:**
- Service name (H3)
- Price (bold)
- Duration (small muted text)
- Entire card is clickable

**Behavior:**
- Tap → selection + scroll to time slots

### Implementation Roadmap

| Phase | Components | Reason |
|-------|------------|--------|
| **Phase 1** | ServiceCard, TimeSlotPicker, BookingConfirmation | Client booking flow |
| **Phase 2** | AppointmentCard, DayView, BottomNav | Barber dashboard |
| **Phase 3** | OnboardingWizard | New salon onboarding |

## UX Consistency Patterns

### Button Hierarchy

| Type | Usage | Style |
|------|-------|-------|
| **Primary** | Main action (Confirm, Book) | Accent background, white text |
| **Secondary** | Secondary action (Cancel, Back) | Transparent background, border |
| **Destructive** | Dangerous action (Delete) | Red background, white text |
| **Ghost** | Tertiary action (Link, More info) | Text only, no background |

**Rule:** Maximum **1 Primary button** per screen.

### Feedback Patterns

| State | Color | Icon | Behavior |
|-------|-------|------|----------|
| **Success** | Green `#22C55E` | ✓ Check | Toast + animation |
| **Error** | Red `#EF4444` | ✗ X | Persistent toast until action |
| **Warning** | Yellow `#F59E0B` | ⚠ | Toast 5 seconds |
| **Info** | Blue accent | ℹ | Toast 3 seconds |

**Animation:** Toasts slide in from top, disappear with fade-out.

### Form Patterns

| Element | Behavior |
|---------|----------|
| **Validation** | Inline, after blur (not during typing) |
| **Error** | Red text below field + red border |
| **Required fields** | No asterisk — everything is required by default |
| **Placeholder** | Concrete example ("06 12 34 56 78") |
| **Auto-focus** | First field auto-focused on modal open |

### Navigation Patterns

| Context | Pattern |
|---------|---------|
| **Client (Booking)** | Vertical scroll single-page, no menu |
| **Barber (Mobile)** | Bottom tabs: Agenda / Appointments / Settings |
| **Barber (Desktop)** | Left sidebar + main content |
| **Back** | ← Arrow top-left (always) |

### Empty & Loading States

| State | Pattern |
|-------|---------|
| **Loading** | Skeleton loaders (no spinner) |
| **Empty** | Illustration + encouraging message + CTA |
| **Error** | Clear message + "Retry" button |
| **Offline** | Top banner: "Offline mode" |

### Modal & Overlay Patterns

| Rule | Application |
|------|-------------|
| **Close** | Click outside + X button + Escape key |
| **Focus trap** | Focus stays inside modal while open |
| **Animation** | Fade-in 200ms + slight scale-up |
| **Backdrop** | Black 50% opacity |

## Responsive Design & Accessibility

### Responsive Strategy

| Device | Strategy |
|--------|----------|
| **Mobile (< 768px)** | **Primary** design — everything is mobile-first. Bottom tabs for navigation. |
| **Tablet (768px - 1023px)** | Slightly wider layout, same navigation as mobile. |
| **Desktop (≥ 1024px)** | Left sidebar for dashboard. Wider content but never beyond 1200px. |

**Approach:** Mobile-first. Design for mobile, then enhance for larger screens.

### Breakpoint Strategy

| Token | Value | Usage |
|-------|-------|-------|
| `sm` | 640px | Small adjustments |
| `md` | 768px | Tablet breakpoint |
| `lg` | 1024px | Desktop breakpoint |
| `xl` | 1280px | Large screens |

*Use Tailwind default breakpoints.*

### Accessibility Strategy

**Target Level:** WCAG 2.1 **AA** (industry standard).

| Criterion | Implementation |
|-----------|----------------|
| **Contrast** | 4.5:1 minimum (already met with dark palette) |
| **Touch targets** | 44x44px minimum |
| **Visible focus** | Focus ring on all interactive elements |
| **Keyboard navigation** | Tab, Enter, Escape work everywhere |
| **Screen readers** | ARIA labels on all interactive elements |
| **Skip links** | "Skip to content" link at top to bypass nav |

### Testing Strategy

| Type | Method |
|------|--------|
| **Responsive** | Real device testing (iPhone, Android) + DevTools |
| **Accessibility** | axe DevTools, Lighthouse, manual keyboard testing |
| **Screen reader** | VoiceOver (Mac/iOS), TalkBack (Android) |

### Implementation Guidelines

- **Units:** Use `rem` for fonts, `%` or `vh/vw` for layouts
- **Images:** Next.js `<Image>` with `sizes` for responsive
- **Media queries:** Mobile-first (`min-width`)
- **Focus:** Never remove `:focus` — style it properly with visible ring
