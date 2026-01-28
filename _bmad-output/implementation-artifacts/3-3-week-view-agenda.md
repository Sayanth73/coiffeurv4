# Story 3.3: Week View Agenda

## Story

As a **salon staff member**,
I want **to switch to a week view of my agenda**,
So that **I can see my schedule for the coming days at a glance**.

## Status

- [x] Task 1: Create WeekView component structure
- [x] Task 2: Implement week navigation & data fetching
- [x] Task 3: Add day summary cards with appointment counts
- [x] Task 4: Integrate toggle between DayView and WeekView
- [x] Task 5: Polish animations and responsive design

## Acceptance Criteria

**AC1:** Given a staff member is on the dashboard, when they toggle to week view, then appointments for the current week are displayed. ✅

**AC2:** Each day shows a summary: appointment count, blocked slots count, and first/last appointment time. ✅

**AC3:** Tapping a day navigates to that day's detail view (DayView). ✅

**AC4:** Navigation allows moving to previous/next week. ✅

**AC5:** Current day is visually highlighted. ✅

## Technical Notes

- Reuse `getDashboardAppointments` but extend to fetch full week
- Create new `getWeekSummary(startDate: Date)` in `dashboard-actions.ts`
- WeekView component lives at `src/components/dashboard/WeekView.tsx`
- Use Framer Motion for view toggle animation
- Mobile: 7-day vertical list. Desktop: grid layout
- Follow "Midnight Premium" design system from UX spec

## Tasks

### Task 1: Create WeekView Component Structure

- [x] 1.1 Create `WeekView.tsx` with TypeScript interfaces
- [x] 1.2 Define DaySummary type: { date, appointmentCount, blockedCount, firstTime, lastTime }
- [x] 1.3 Build basic grid layout (7 day cards)

### Task 2: Week Data Fetching

- [x] 2.1 Create `getWeekSummary(startOfWeek: Date)` in `dashboard-actions.ts`
- [x] 2.2 Fetch all appointments + blocked_slots for 7-day range
- [x] 2.3 Group results by date and compute summaries

### Task 3: Day Summary Cards

- [x] 3.1 Create DaySummaryCard component (integrated in WeekView.tsx)
- [x] 3.2 Display: day name, date, appointment count, time range
- [x] 3.3 Visual indicator for "today" (badge + ring)
- [x] 3.4 Handle empty days gracefully ("Aucun rendez-vous")

### Task 4: View Toggle & Navigation

- [x] 4.1 Add toggle button (Day/Week) in DashboardClient
- [x] 4.2 Implement week navigation (Prev/Next week + "Cette semaine" buttons)
- [x] 4.3 Click on day card → navigate to that day's DayView

### Task 5: Polish & Responsive

- [x] 5.1 Add Framer Motion animations for view transitions
- [x] 5.2 Ensure mobile-first responsive layout (1 col mobile, 2 col tablet, 7 col desktop)
- [x] 5.3 Match "Midnight Premium" aesthetic (dark cards, subtle borders, amber for blocked)

## Definition of Done

- [x] Staff can toggle between Day and Week view
- [x] Week view shows 7-day summary with accurate counts
- [x] Clicking a day navigates to DayView for that date
- [x] Animations are smooth and premium-feeling
- [x] Works on mobile and desktop

## Dev Agent Record

### Implementation Plan
- Extend dashboard-actions for week data
- Build WeekView with DaySummaryCard
- Add view toggle to existing DashboardClient
- Polish with animations

### Files Created/Modified
- `src/lib/dashboard-types.ts` (NEW) - Shared types for client/server
- `src/lib/dashboard-actions.ts` (MODIFIED) - Added getWeekSummary function
- `src/app/actions.ts` (MODIFIED) - Added fetchWeekSummaryAction server action
- `src/components/dashboard/WeekView.tsx` (NEW) - Week view component
- `src/components/dashboard/DashboardClient.tsx` (MODIFIED) - Added view toggle

### Change Log
- 2026-01-25: Story file created
- 2026-01-25: Implemented all tasks - WeekView component with Day/Week toggle, week navigation, DaySummaryCards with counts and "today" indicator
- 2026-01-25: Build passes ✅
