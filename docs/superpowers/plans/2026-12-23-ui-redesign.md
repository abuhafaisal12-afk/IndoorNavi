# FIN UI Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the dark-violet & frosted-glass FIN Figma UI design across all existing user pages, independent navigation (`3.0`), and the Sprint 3 Admin suite (`5.1`, `5.3`, `5.4`) on branch `feat/ui-redesign`.

**Architecture:** Dual-shell Next.js App Router layout (`PublicHeroShell` for `/`, `/login`, `/signup`; `AppSidebarShell` for `/search`, `/rooms/[code]`, `/navigate`, `/bookings`, `/bookings/history`, `/account`, `/forbidden`, and `/admin/*`), backed by pure tested helpers (`lib/rooms/categories.ts`, `lib/booking/tabs.ts`, `lib/admin/utilization.ts`) and existing Supabase queries/actions with zero schema changes.

**Tech Stack:** Next.js 16.5.1 (App Router), React 19, TypeScript (strict), Tailwind CSS v4, Supabase (`@supabase/ssr`, `@supabase/supabase-js`), `node --test`.

**Spec:** [2026-12-23-ui-redesign-design.md](file:///c:/Users/User/Documents/GitHub/IndoorNavi/docs/superpowers/specs/2026-12-23-ui-redesign-design.md)

## Global Constraints
- Zero Supabase schema migrations or new DB columns/tables.
- Preserve `@siswa.um.edu.my` / `@um.edu.my` email validation, `08:00–22:00` operating hours, `1-day` lead time, and QR deep links (`/navigate?start=...&dest=...`).
- Never label empty timetables as `"Available Now"` or `"42 rooms available now"`.
- Seeded Semester I `CLASS` hours remain selectable on `/bookings` with a non-blocking overlap notice; only `BOOKED` and `BLOCKED` hours block slot selection.
- Responsive down to `360px` viewport; `npm.cmd test`, `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build` must all pass with 0 errors and 0 warnings.

## Review Focus
- Guest access on public routes (`/`, `/search`, `/rooms/[code]`, `/navigate`) must never redirect or throw when `getOptionalShellUser()` returns `null`.
- Non-admin users must never see Admin sidebar links or access `/admin/*` (still gated by `requireAdmin()`).
- Selecting a room in `/search` or `/bookings` must update URL/availability cleanly without stale race conditions or crashing when `rooms` is empty.
- Clicking `CLASS` hours in `/bookings` must select the slot and show the non-blocking class overlap notice without preventing submission.
- Missing `public/images/campus-bg.png` or `public/images/fin-logo.png` must fall back cleanly with zero broken image icons.

---

### Task 1: Pure Domain Helpers & Unit Tests

**Files:**
- Create: `lib/rooms/categories.ts`
- Create: `lib/booking/tabs.ts`
- Modify: `lib/admin/utilization.ts`
- Create: `tests/ui-helpers.test.mjs`
- Modify: `tests/admin-utilization.test.mjs`

**Interfaces:**
- Produces:
  - `RoomCategoryId` (`"all" | "tutorial" | "lab" | "lecture" | "other"`), `ROOM_CATEGORIES`, `matchesRoomCategory(roomType: string, category: RoomCategoryId): boolean` in `lib/rooms/categories.ts`
  - `BookingTabId` (`"upcoming" | "history" | "cancelled"`), `partitionUserBookings<T extends { status: string; booking_date: string }>(bookings: readonly T[], todayDate: string): { upcoming: T[]; history: T[]; cancelled: T[] }` in `lib/booking/tabs.ts`
  - `DailyUtilizationPoint` (`{ date: string; dayLabel: string; occupiedHours: number; availableHours: number; utilizationPercent: number }`) and `computeDailyUtilizationSeries(params)` in `lib/admin/utilization.ts`

- [ ] **Step 1: Write failing tests in `tests/ui-helpers.test.mjs` and `tests/admin-utilization.test.mjs`**
  Test `matchesRoomCategory` across all 5 categories, `partitionUserBookings` across upcoming/past/cancelled/admin_blocked, and `computeDailyUtilizationSeries` for a 7-day window with merged booking + timetable intervals.
- [ ] **Step 2: Run tests to verify failure**
  Run: `node --test tests/ui-helpers.test.mjs tests/admin-utilization.test.mjs`
  Expected: FAIL (missing module/export).
- [ ] **Step 3: Implement `lib/rooms/categories.ts`, `lib/booking/tabs.ts`, and `computeDailyUtilizationSeries` in `lib/admin/utilization.ts`**
- [ ] **Step 4: Run tests to verify pass**
  Run: `node --test tests/ui-helpers.test.mjs tests/admin-utilization.test.mjs`
  Expected: PASS.
- [ ] **Step 5: Commit**
  `git add lib/rooms/categories.ts lib/booking/tabs.ts lib/admin/utilization.ts tests/ui-helpers.test.mjs tests/admin-utilization.test.mjs && git commit -m "feat(ui): add pure category, booking tab, and daily utilization helpers"`

---

### Task 2: Server Session & Query Helpers

**Files:**
- Modify: `lib/auth/session.ts`
- Modify: `lib/rooms/search.ts`
- Modify: `lib/admin/queries.ts`

**Interfaces:**
- Produces:
  - `ShellUser` & `getOptionalShellUser(): Promise<ShellUser | null>` in `lib/auth/session.ts`
  - `listAllRooms(): Promise<{ rooms: RoomSearchRoom[] | null; error: string | null }>` in `lib/rooms/search.ts`
  - `AdminActivityItem` & `getAdminRecentActivity(limit?: number)` & `getAdminBlockedRooms()` in `lib/admin/queries.ts`

- [ ] **Step 1: Implement `getOptionalShellUser` in `lib/auth/session.ts`** (non-redirecting; catches missing session cleanly and fetches `full_name, role` from `profiles`).
- [ ] **Step 2: Implement `listAllRooms` in `lib/rooms/search.ts`** (ordered by `block`, `code`).
- [ ] **Step 3: Implement `getAdminRecentActivity` & `getAdminBlockedRooms` in `lib/admin/queries.ts`**.
- [ ] **Step 4: Verify typecheck**
  Run: `npm.cmd run typecheck`
  Expected: PASS.
- [ ] **Step 5: Commit**
  `git add lib/auth/session.ts lib/rooms/search.ts lib/admin/queries.ts && git commit -m "feat(ui): add shell user, directory listing, and admin activity queries"`

---

### Task 3: Theme Tokens, Campus Backdrop, Branding & Feature Visuals

**Files:**
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`
- Create: `components/branding/CampusBackdrop.tsx`
- Create: `components/branding/FinLogo.tsx`
- Create: `components/rooms/RoomTypeThumbnail.tsx`
- Create: `components/landing/FeatureCardVisuals.tsx`

- [ ] **Step 1: Update `app/globals.css` & `app/layout.tsx`** with dark-violet base (`#0C0A14`), ambient radial glow utilities, glass surface helpers, crisp system-ui sans stack, and `color-scheme: dark`.
- [ ] **Step 2: Create `CampusBackdrop.tsx` & `FinLogo.tsx`** with automatic image load/fallback handling (`public/images/campus-bg.png` and `public/images/fin-logo.png`).
- [ ] **Step 3: Create `RoomTypeThumbnail.tsx`** (deterministic stylized SVG thumbnail per `room_type`).
- [ ] **Step 4: Create `FeatureCardVisuals.tsx`** (`InteractiveMapPreview` with `2D | 3D` toggle, `QrCheckpointPreview`, `GuidancePreview`, `RealtimeBookingPreview`).
- [ ] **Step 5: Verify typecheck & commit**
  Run: `npm.cmd run typecheck`
  `git add app/globals.css app/layout.tsx components/branding components/rooms/RoomTypeThumbnail.tsx components/landing/FeatureCardVisuals.tsx && git commit -m "feat(ui): add dark-violet theme tokens, brand components, and landing visuals"`

---

### Task 4: Shared Dual Shells (`PublicHeroShell` & `AppSidebarShell`)

**Files:**
- Create: `components/shell/PublicHeroShell.tsx`
- Create: `components/shell/AppSidebarShell.tsx`
- Create: `components/shell/SidebarNavClient.tsx`

**Interfaces:**
- Consumes: `ShellUser` from `lib/auth/session.ts`, `CampusBackdrop` & `FinLogo`.
- Produces: `PublicHeroShell({ user, activeNav, children })` and `AppSidebarShell({ user, children })`.

- [ ] **Step 1: Implement `PublicHeroShell.tsx`** (floating glass pill navbar, mobile dropdown menu, session-aware Login/Sign Up or My bookings/Account/Admin).
- [ ] **Step 2: Implement `SidebarNavClient.tsx` & `AppSidebarShell.tsx`** (persistent `w-60` left sidebar on `lg:`, mobile sticky bar + slide-over drawer `< lg`, conditional Admin section when `user?.isAdmin`, guest vs signed-in footer).
- [ ] **Step 3: Verify typecheck & commit**
  Run: `npm.cmd run typecheck`
  `git add components/shell && git commit -m "feat(ui): add PublicHeroShell and AppSidebarShell layouts"`

---

### Task 5: Landing, Login, and Sign Up Pages

**Files:**
- Modify: `app/page.tsx`
- Modify: `components/search/RoomSearchBox.tsx`
- Modify: `app/(auth)/login/page.tsx`
- Modify: `app/(auth)/signup/page.tsx`
- Modify: `components/auth/LoginForm.tsx`
- Modify: `components/auth/SignupForm.tsx`

- [ ] **Step 1: Update `RoomSearchBox.tsx`** to support `"hero"` and `"dashboard"` variants while keeping `"light"`/`"dark"` compatibility.
- [ ] **Step 2: Redesign `app/page.tsx`** inside `PublicHeroShell` with frosted hero card, live confirmed room/floor count badge, and 2×2 `Explore All Features` bento grid.
- [ ] **Step 3: Redesign `LoginForm.tsx`, `SignupForm.tsx`, `login/page.tsx`, `signup/page.tsx`** inside `PublicHeroShell` with glass card, email/key icons, password visibility eye toggle, and UM domain placeholders (`@siswa.um.edu.my` / `@um.edu.my`).
- [ ] **Step 4: Verify typecheck & commit**
  Run: `npm.cmd run typecheck`
  `git add app/page.tsx components/search/RoomSearchBox.tsx app/\(auth\) components/auth && git commit -m "feat(ui): redesign landing, login, and signup pages"`

---

### Task 6: Room Discovery (`/search`) & Room Details (`/rooms/[code]`)

**Files:**
- Create: `components/search/SearchExplorer.tsx`
- Modify: `app/search/page.tsx`
- Modify: `app/rooms/[code]/page.tsx`
- Modify: `components/booking/RoomAvailabilityPanel.tsx`
- Modify: `components/booking/SlotGrid.tsx`

- [ ] **Step 1: Implement `SearchExplorer.tsx`** (category filter pills, 2-column master-detail room cards + sticky white `BOOKING SCHEDULE` 2-day preview with live fetch from `/api/bookings/availability`, mobile-friendly stacked/drawer view).
- [ ] **Step 2: Update `app/search/page.tsx`** inside `AppSidebarShell` (loads `listAllRooms()` or `searchRooms(q)` + initial schedule for first room).
- [ ] **Step 3: Redesign `app/rooms/[code]/page.tsx`, `RoomAvailabilityPanel.tsx`, `SlotGrid.tsx`** inside `AppSidebarShell`.
- [ ] **Step 4: Verify typecheck & commit**
  Run: `npm.cmd run typecheck`
  `git add components/search/SearchExplorer.tsx app/search/page.tsx app/rooms components/booking/RoomAvailabilityPanel.tsx components/booking/SlotGrid.tsx && git commit -m "feat(ui): redesign room search explorer and room details pages"`

---

### Task 7: Bookings, History, Account & Forbidden Pages

**Files:**
- Modify: `app/(protected)/bookings/layout.tsx`
- Modify: `app/(protected)/bookings/page.tsx`
- Modify: `components/booking/BookingWorkbench.tsx`
- Modify: `app/(protected)/bookings/history/page.tsx`
- Modify: `components/booking/BookingList.tsx`
- Modify: `app/account/page.tsx`
- Modify: `app/forbidden/page.tsx`
- Modify: `app/(protected)/bookings/loading.tsx`
- Modify: `app/(protected)/bookings/error.tsx`
- Modify: `components/auth/SignOutButton.tsx`

- [ ] **Step 1: Redesign `BookingWorkbench.tsx` & `bookings/page.tsx`** inside `AppSidebarShell` with interactive `CHOOSE A SLOT` visual hourly calendar (preserving `CLASS` selectability + non-blocking warning, Realtime sync, 5-state legend), lavender room summary card, and `Booking Application` card.
- [ ] **Step 2: Redesign `BookingList.tsx` & `bookings/history/page.tsx`** with `Upcoming · N`, `History · N`, `Cancelled · N` tabs, `RoomTypeThumbnail`, status badges, `Navigate` link, and 2-step `Cancel`.
- [ ] **Step 3: Redesign `account/page.tsx`, `forbidden/page.tsx`, `SignOutButton.tsx`, and booking `loading.tsx`/`error.tsx`**.
- [ ] **Step 4: Verify typecheck & commit**
  Run: `npm.cmd run typecheck`
  `git add app/\(protected\)/bookings components/booking/BookingWorkbench.tsx components/booking/BookingList.tsx app/account/page.tsx app/forbidden/page.tsx components/auth/SignOutButton.tsx && git commit -m "feat(ui): redesign booking workbench, history tabs, and account pages"`

---

### Task 8: Independent Navigation & Admin Suite

**Files:**
- Modify: `app/navigate/page.tsx`
- Modify: `app/navigate/loading.tsx`
- Modify: `app/navigate/error.tsx`
- Modify: `components/navigation/NavigationWorkbench.tsx`
- Modify: `components/navigation/DirectionsList.tsx`
- Modify: `components/navigation/QrScannerModal.tsx`
- Modify: `app/admin/layout.tsx`
- Modify: `app/admin/page.tsx`
- Modify: `app/admin/rooms/page.tsx`
- Modify: `app/admin/bookings/page.tsx`
- Modify: `app/admin/utilization/page.tsx`
- Modify: `app/admin/loading.tsx`
- Modify: `app/admin/error.tsx`
- Modify: `components/admin/AdminNav.tsx`
- Modify: `components/admin/AdminRoomsManager.tsx`
- Modify: `components/admin/AdminBookingsManager.tsx`

- [ ] **Step 1: Redesign `/navigate` (`page.tsx`, `NavigationWorkbench.tsx`, `DirectionsList.tsx`, `QrScannerModal.tsx`, `loading.tsx`, `error.tsx`)** inside `AppSidebarShell` with dark-violet cards and glowing route steps.
- [ ] **Step 2: Update `app/admin/layout.tsx` & `AdminNav.tsx`** to use `AppSidebarShell` + compact mobile admin section pills.
- [ ] **Step 3: Redesign `app/admin/page.tsx`** (4 KPI cards, 7-day `ROOM UTILIZATION` violet bar chart via `computeDailyUtilizationSeries`, `RECENT ACTIVITY` split into Active room blocks + Recent bookings/blocks, quick module cards).
- [ ] **Step 4: Redesign `AdminRoomsManager.tsx`, `AdminBookingsManager.tsx`, `admin/rooms/page.tsx`, `admin/bookings/page.tsx`, `admin/utilization/page.tsx`, `admin/loading.tsx`, `admin/error.tsx`** in the dark-violet theme.
- [ ] **Step 5: Run full verification suite**
  Run: `npm.cmd test; npm.cmd run typecheck; npm.cmd run lint; npm.cmd run build`
  Expected: All tests pass, 0 TS errors, 0 ESLint errors/warnings, Next.js production build succeeds.
- [ ] **Step 6: Commit & push `feat/ui-redesign`**
  `git add -A && git commit -m "feat(ui): redesign navigation workbench and admin suite" && git push -u origin feat/ui-redesign`
