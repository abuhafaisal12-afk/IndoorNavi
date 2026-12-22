# FIN UI Redesign — Design Specification

Date: 2026-12-23  
Branch: `feat/ui-redesign` (combines `feat/navigation-core` + `sprint-3-admin`)  
Source Concept: Alliyana's Figma UI concept (`FIN — FCSIT Indoor Navigator`, 7-page PDF export)

---

## 1. Intent & Why

Upgrade the entire **FCSIT Indoor Navigator (FIN)** web application from its current prototype slate/sky styling to the team's approved dark-violet and frosted-glass Figma UI concept across all user-facing pages, the full Sprint 3 Admin suite (`5.1`, `5.3`, `5.4`), and the floor-plan-independent Navigation workbench (`3.0`).

The redesign must unify all currently built modules on a single branch (`feat/ui-redesign`) **without modifying the Supabase database schema or losing any verified business rules, RLS protections, deep links, Realtime updates, or automated tests.**

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- Unify `feat/navigation-core` (3.0 independent navigation) and `sprint-3-admin` (5.0 admin suite) onto `feat/ui-redesign` so every implemented feature lives under one cohesive UI.
- Implement a two-shell architecture matching Figma:
  1. **`PublicHeroShell`** (`/`, `/login`, `/signup`): Full-bleed 3D campus backdrop with a floating glassmorphic pill navbar.
  2. **`AppSidebarShell`** (`/search`, `/rooms/[code]`, `/navigate`, `/bookings`, `/bookings/history`, `/account`, `/forbidden`, `/admin`, `/admin/rooms`, `/admin/bookings`, `/admin/utilization`): Dark-violet dashboard layout with a persistent left sidebar on desktop and a responsive drawer/header on mobile (`360px`+).
- Recreate all 4 Landing page feature-card visuals in code as responsive React/SVG components (`2D & 3D Interactive Maps` preview card with interactive `2D | 3D` preview toggle, `QR Navigation Checkpoint` phone-and-sign graphic, `Live Step by Step Guidance` route preview, `Real Time Bookings` preview).
- Provide clean, drop-in static asset paths for the user-exported **3D campus background** and **UM/FIN header logo** with seamless CSS/SVG fallbacks so the UI looks polished both before and after those files are added to `public/images/`.
- Deliver Figma's richer interaction patterns while preserving existing routes:
  - `/search`: Category filter pills + 2-column master-detail room directory & live schedule preview.
  - `/bookings`: Interactive visual hourly slot calendar (`08:00–22:00`) + room summary card + booking form.
  - `/bookings/history`: `Upcoming`, `History`, and `Cancelled` tabs with counts, status badges, `Navigate`, and 2-step `Cancel`.
  - `/admin`: Figma's Admin Overview (KPI cards, 7-day utilization bar chart, recent activity feed) backed by real database queries, plus full dark-violet restyling of `/admin/rooms`, `/admin/bookings`, and `/admin/utilization`.
  - `/navigate`: Dark-violet restyling of `NavigationWorkbench`, `DirectionsList`, and `QrScannerModal`.

### Non-Goals
- **No database migrations or schema changes.** Do not add `student_id` to `profiles`, `contact` to `bookings`, `image_url` to `rooms`, or an `audit_logs` table.
- **No password-reset or email-confirmation flows.** Omit `Forgot password?` on Login because Supabase Auth email confirmations/SMTP are disabled in this project.
- **No real 3D WebGL map viewer or invented floor-plan SVGs.** `/navigate` keeps its honest 2D floor-plan placeholder until team SVG assets and graph coordinates are supplied.
- **No new npm UI icon/chart libraries required.** Inline SVGs and Tailwind CSS v4 utilities keep the bundle lightweight and deterministic.

### Anti-Goals (Must Never Happen)
- **Never present an empty timetable as `"Available Now"` or `"42 rooms available now"`.** Per `PROJECT_CONTEXT.md` §1.4 and `HANDOFF.md`, a semester timetable snapshot is not live physical occupancy.
- **Never invent unverified room capacities, facilities, or room codes.** Always display real confirmed FCSIT codes (`MM1`, `BT1`, `DK1`, etc.), `Blok A` / `Blok B`, and `Aras Bawah` / `Aras Dua` / `Aras Tiga` (no `Aras Satu`).
- **Never break `@siswa.um.edu.my` / `@um.edu.my` auth validation, `08:00–22:00` operating hours, `1-day` booking lead time, QR deep links (`/navigate?start=...&dest=...`), or `360px` mobile usability.**

---

## 3. Technical & Domain Constraints

- **Stack:** Next.js 16.5.1 (App Router), React 19, TypeScript (strict), Tailwind CSS v4 (`@import "tailwindcss";` in `app/globals.css`), Supabase (`@supabase/ssr`, `@supabase/supabase-js`).
- **Offline-safe typography:** Keep a crisp modern sans font stack in CSS without runtime Google Font network dependency so `npm run build` succeeds deterministically in all environments.
- **Frozen DB schema & policies:** All queries continue using existing tables (`profiles`, `floors`, `rooms`, `timetables`, `bookings`, `booking_availability`, `map_nodes`, `map_edges`, `qr_checkpoints`) and existing RLS rules.
- **Server Components by default:** Only leaf interactive widgets (`RoomSearchBox`, `SearchExplorer`, `BookingWorkbench`, `BookingList`, `NavigationWorkbench`, `QrScannerModal`, `AdminRoomsManager`, `AdminBookingsManager`, mobile sidebar drawer, feature-card preview toggle) use `"use client"`.
- **Verification gates:** `npm.cmd test`, `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build` must all pass with 0 errors and 0 warnings.

---

## 4. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
|---|---|---|---|
| **Approach A (Selected)** | **Unified Dual-Shell Architecture** (`PublicHeroShell` + `AppSidebarShell`) + shared dark-violet theme tokens + `/search` master-detail split & `/admin` overview charts | Requires upfront layout refactoring across 12 routes and handling Guest / Student / Admin states in one sidebar; eliminates duplicated navbars, keeps all URLs & deep links intact, and scales cleanly down to `360px`. | **Chosen by user** |
| Approach B | Page-by-page standalone restyling without shared shells or `/search` split view | Lower upfront layout change, but duplicates sidebar/navbar markup across 9+ routes and omits Figma's split-screen room discovery & schedule preview. | Rejected |
| Approach C | Consolidate all routes into a single client-side tabbed SPA (`/app`) | Breaks shareable URLs (`/rooms/MM1`, `/navigate?start=...&dest=...`), QR deep links, and Next.js Server Component architecture. | Rejected |

---

## 5. Design Specification

### 5.1 Visual System & Design Tokens (`app/globals.css`)
- **Canvas & Ambient Glow:** Deep obsidian-violet base (`#0C0A14` / `#13111E`) with a soft bottom-left radial violet luminescence (`#7C3AED` / `#8B5CF6` fading into `#0C0A14`) matching the Figma sidebar and dashboard pages.
- **Primary Accent:** Violet gradient (`from-[#7C3AED] to-[#936BFF]`, hover `from-[#6D28D9] to-[#7C3AED]`), focus rings in `violet-400/60`.
- **Surfaces:**
  - *Hero / Auth Frosted Glass:* `bg-white/15`–`bg-[#2B2638]/55` with `backdrop-blur-xl`, `border border-white/25`, soft outer shadow.
  - *Dashboard Dark Cards:* `bg-[#171422]/90` with `border border-white/10`, elevated hover `border-violet-400/35`.
  - *Selected Room Card (Figma p.3/p.4):* Frosted light-lavender surface (`bg-[#CBC7D6]/90` or `#DCD8E8` with dark `#141122` text and violet room code `#6D28D9`) for clear active selection contrast.
  - *Schedule / Calendar & Application Surfaces (Figma p.3/p.7):* Crisp white (`bg-white text-slate-950 rounded-2xl shadow-xl`) for dense hourly schedules and form readability, preserving the exact Figma contrast between dark shell and white calendar sheet.
- **Semantic Status Colors (WCAG AA compliant):**
  - Confirmed / Selected / Open positive: Emerald (`emerald-500/20` text `emerald-300` on dark; `#9CD89B` / `emerald-800` on white calendar).
  - Scheduled Class (Timetable): Soft Rose (`#F2A7A7` / `rose-950` on white calendar; `rose-500/20` on dark).
  - Booked (Reservation): Warm Amber (`#FBE28A` / `amber-950` on white calendar; `amber-500/20` on dark).
  - Admin Blocked / Unavailable: Slate/Rose (`#8E8E93` / `slate-950` on calendar; `rose-500/20` on dark).

### 5.2 Drop-in Brand Assets & Code-Generated Visuals (`components/branding/`)
1. **User-exported static assets (drop-in slots):**
   - **3D Campus Background:** `public/images/campus-bg.png` (also check helper note for `.jpg`/`.webp`). Rendered inside `CampusBackdrop` with a subtle dusk-violet gradient overlay (`bg-gradient-to-b from-[#130E24]/55 via-[#130E24]/30 to-[#0C0A14]/95`) and automatic graceful fallback (no broken `<img>` icon) if the file hasn't been exported yet.
   - **UM / FIN Header Logo:** `public/images/fin-logo.png` (optional drop-in). Rendered inside `FinLogo` with an inline SVG fallback crest + `FIN` / `FCSIT INDOOR NAVIGATOR` lockup so the brand header always renders crisply.
2. **Code-recreated Landing feature graphics (`components/landing/FeatureCardVisuals.tsx`):**
   - `InteractiveMapPreview`: Client component featuring the `2D | 3D` segmented pill toggle (switching between a crisp schematic 2D floor plan of Blok A / Connecting Bridge / Blok B with animated purple route path and an isometric 3D-tilted CSS perspective preview of the same schematic).
   - `QrCheckpointPreview`: Crisp SVG/HTML illustration of a wall poster (`UM | FCSIT · QR CHECKPOINT · 01 · MAIN ENTRANCE (BLOK A)`) paired with a tilted smartphone viewfinder scanning the QR code and showing a `"Checkpoint Found"` toast.
   - `GuidancePreview`: Clean step pill sequence (`Main Entrance → Courtyard → DK2` with `3 min · 300 m` badge).
   - `RealtimeBookingPreview`: Mini slot status strip (`09:00 Booked`, `10:00 Open`, `11:00 Open · Realtime sync`).
3. **Room-type thumbnails (`components/rooms/RoomTypeThumbnail.tsx`):**
   - Deterministic stylized architectural SVG/card thumbnail keyed by `room_type` (Lab, Lecture Hall, Lecture Room, Tutorial Room, Seminar/Meeting, Lounge, Prayer Room, Office, Bridge/Facility) with subtle violet grid/iconography and block/floor badge, replacing Figma's stock classroom photo cleanly without inventing unverified photos.

### 5.3 Shared Session Helper & Dual Shells

#### Session Helper (`lib/auth/session.ts`)
Add `getOptionalShellUser()` (non-redirecting) returning:
```ts
export type ShellUser = {
  id: string;
  email: string;
  fullName: string | null;
  role: "student" | "lecturer" | "admin";
  isAdmin: boolean;
};
```
Returns `null` when signed out (never redirects on public pages). Keeps `requireUser`, `requireAdmin`, and `isCurrentUserAdmin` untouched.

#### `PublicHeroShell` (`components/shell/PublicHeroShell.tsx`)
Used by `/`, `/login`, `/signup`:
- Full-bleed `CampusBackdrop`.
- Floating glassmorphic pill top bar (`max-w-6xl mx-auto rounded-full border border-white/25 bg-white/15 backdrop-blur-xl`):
  - Left: `FinLogo` linking to `/`.
  - Center nav links: `Explore` (`/`), `Find a room` (`/search`), `Bookings` (`/bookings`), `Interactive Map` (`/navigate`), with active frosted-white pill state.
  - Right actions:
    - If signed out: `Login` (`/login`) + `Sign Up` (`/signup`) pill buttons (active route highlighted in violet).
    - If signed in: `My bookings` (`/bookings/history`), `Admin` (`/admin`, admins only), and compact user avatar pill (`/account`).
  - Mobile (`< md`): Logo left, primary CTA + hamburger menu button right opening a frosted dark dropdown menu with all nav & auth links (`>= 44px` touch targets).

#### `AppSidebarShell` (`components/shell/AppSidebarShell.tsx`)
Used by `/search`, `/rooms/[code]`, `/navigate`, `/bookings`, `/bookings/history`, `/account`, `/forbidden`, and `/admin/*`:
- Desktop (`lg:`): Two-column layout (`grid-cols-[240px_1fr]` or fixed `w-60` left rail + fluid main canvas with ambient bottom-left violet glow).
  - Sidebar header: `FinLogo` + divider line.
  - Main nav items (diamond/geometric SVG icons matching Figma):
    - `Explore` (`/`)
    - `Find a room` (`/search` — active on `/search` & `/rooms/*`)
    - `Indoor map` (`/navigate`)
    - `Book a room` (`/bookings` — exact match)
    - `My bookings` (`/bookings/history`)
  - Admin section (rendered ONLY when `user?.isAdmin` is `true`, separated by subtle `ADMIN` section label):
    - `Overview` (`/admin` — exact match)
    - `Rooms (5.1)` (`/admin/rooms`)
    - `Bookings & Blocks (5.3)` (`/admin/bookings`)
    - `Utilization (5.4)` (`/admin/utilization`)
  - Sidebar footer:
    - If signed in: Circular violet avatar with initials (from `fullName` or `email`), display name, role subtitle (`Student account` / `Lecturer account` / `Admin account`), linking to `/account`.
    - If guest: Subtle dark glass card linking to `/login` (`Sign in`) and `/signup` (`Create account`).
- Mobile (`< lg`): Sticky top bar (`h-16`) with `FinLogo` and menu button opening a slide-over dark-violet sidebar drawer with backdrop dismiss.

### 5.4 Page-by-Page Redesign Mapping

#### 1. Landing / Explore (`app/page.tsx`) — Figma p.1
- Rendered inside `PublicHeroShell`.
- Queries confirmed room & floor counts from Supabase (`rooms` count, `floors` count) for an honest hero badge (e.g., `"45 confirmed rooms · 6 floors across Blok A & B"` — falls back gracefully if query fails).
- Left-aligned frosted-glass hero card (`max-w-xl`):
  - Heading: **`FCSIT`** (violet accent `#8B5CF6`) **`INDOOR NAVIGATOR`** (white, bold uppercase).
  - Subtitle: *"Find rooms, navigate between floors, and book spaces — all in one place, designed for the way FCSIT moves."*
  - Embedded `RoomSearchBox` styled with a new `"hero"` variant (white pill container, search icon, live keyboard-accessible suggestions dropdown, violet `"Search rooms →"` submit button).
  - Honest campus summary pill below search bar (with subtle violet/emerald dot).
- Lower dark section (`Explore All Features` / *"Everything you need to explore to navigate FCSIT"*):
  - 2×2 bento grid (`md:grid-cols-2`) containing:
    1. **2D & 3D Interactive Maps** (`InteractiveMapPreview` + link to `/navigate`)
    2. **QR Navigation Checkpoint** (`QrCheckpointPreview` + link to `/navigate`)
    3. **Live Step by Step Guidance** (`GuidancePreview` + link to `/navigate`)
    4. **Real Time Bookings** (`RealtimeBookingPreview` + link to `/bookings`)
- Footer strip: `Universiti Malaya · FCSIT · FIN`.

#### 2. Login (`app/(auth)/login/page.tsx`) & Sign Up (`app/(auth)/signup/page.tsx`) — Figma p.2 & p.6
- Rendered inside `PublicHeroShell` (centered vertically over the campus backdrop).
- Frosted-glass card (`max-w-md w-full rounded-3xl border border-white/25 bg-[#2A2536]/60 backdrop-blur-xl p-6 sm:p-8`).
- **Login (`LoginForm.tsx`):**
  - Title `Log in to FIN`, subtitle `Use your University of Malaya account to continue.`
  - `UNIVERSITY EMAIL` input with envelope icon, placeholder `matricno@siswa.um.edu.my or name@um.edu.my`.
  - `PASSWORD` input with key icon and show/hide visibility eye toggle.
  - Full-width violet gradient `Log in` button.
  - Footer link `Don't have an account? Sign up` (preserving `?next=`).
  - Omit unbacked `Forgot password?` and `Remember me` controls.
- **Sign Up (`SignupForm.tsx`):**
  - Title `Create FIN Account`, subtitle `Register with your UM student or staff email.`
  - `FULL NAME` (`e.g. ALI BIN ABU`), `UNIVERSITY EMAIL` (`matricno@siswa.um.edu.my or name@um.edu.my`), `PASSWORD`, and `CONFIRM PASSWORD` (both with eye visibility toggle, preserving existing `signUpSchema`).
  - Full-width violet gradient `Sign Up` button + link to `/login`.

#### 3. Find a Room (`app/search/page.tsx`) & Room Details (`app/rooms/[code]/page.tsx`) — Figma p.3
- **`/search` (`SearchExplorer.tsx` inside `AppSidebarShell`):**
  - Server component loads confirmed directory rooms (filtered by `q` when provided via `searchRooms(q)`, or full sorted directory of 45 rooms via a new `listAllRooms()` helper in `lib/rooms/search.ts` when `q` is empty) + default schedule for the first/selected room on `minDate` (tomorrow).
  - Top bar: Page title `Find a room`, full-width frosted search pill (`RoomSearchBox` `"dashboard"` variant submitting to `/search`), and interactive category filter chips:
    - `All rooms`
    - `Tutorial rooms` (matches `Tutorial Room`)
    - `Labs` (matches `Lab`, `Research Lab`)
    - `Lecture Halls` (matches `Lecture Hall`, `Lecture Room`)
    - `Seminar & Other` (remaining room types: Meeting Room, Seminar Room, Lounge, Common Area, Prayer Room, Office, Facility, Bridge)
  - 2-column desktop split (`lg:grid-cols-12`, 7 cols left / 5 cols right):
    - **Left (`FCSIT SPACES · N rooms`):** Scrollable stack of room cards. Selecting a card highlights it in Figma's light-lavender active style and fetches its schedule in the right panel via `GET /api/bookings/availability`. Each card displays:
      - `RoomTypeThumbnail`
      - Room `code`, `block · floor.name`, bilingual `name_ms` / `name_en`, `room_type`, and capacity (only if non-null)
      - Honest status pill (`Blocked` rose, `Not bookable` slate, or `Bookable` emerald/violet)
      - Action buttons: `Book Slot` (`/bookings?room=...`), `Navigate` (`/navigate?dest=...`), and `Details` (`/rooms/[code]`).
    - **Right (`BOOKING SCHEDULE` sticky white card):**
      - Header `BOOKING SCHEDULE` + room code badge + date navigation (`< Month`, 7-day interactive day strip starting from `minDate`, showing 2 consecutive days side-by-side on desktop or 1 day on mobile).
      - Hourly grid `08:00–22:00` displaying red `SCHEDULED CLASS` blocks (with `course_code` from `timetables`), amber `BOOKED` blocks, and grey `BLOCKED` blocks from `booking_availability`, plus a clear caption: *"Semester I timetable snapshot & recorded bookings — not live occupancy."*
      - Footer CTA linking to `/rooms/[code]` (`Full timetable & details`) and `/bookings?room=...&date=...` (`Book a slot`).
- **`/rooms/[code]`:**
  - Wrapped in `AppSidebarShell`.
  - Restyled room header card with `RoomTypeThumbnail`, bilingual names, honest directory facts, `Navigate here`, and `Book this room`.
  - Weekly Semester I timetable rendered inside a crisp white rounded card for high legibility of multi-hour merged cells, followed by the restyled `RoomAvailabilityPanel` + `SlotGrid`.

#### 4. Booking Form (`app/(protected)/bookings/page.tsx`) — Figma p.7
- Wrapped in `AppSidebarShell` (via `app/(protected)/bookings/layout.tsx` or page wrapper — ensuring `requireUser` runs first).
- Passes signed-in user's `fullName` and `email` into `BookingWorkbench` so the application card shows applicant identity cleanly without DB changes.
- **Top split (`lg:grid-cols-12`, 7 cols left / 5 cols right):**
  - **Left (`CHOOSE A SLOT` white interactive calendar card):**
    - Month/date navigation strip (clamped to `>= minDate`) + hourly interactive slot grid (`08:00–22:00`, synced with Supabase Realtime just like existing `SlotGrid`).
    - **Preserves verified `4.0` booking rules (Design Call):** Seeded Semester I `CLASS` hours remain informational and **selectable** (`lib/booking/slots.ts`, `createBooking`, and existing tests stay unchanged). Only `BOOKED` and `BLOCKED` hours represent booking conflicts.
    - Clicking an open hour (including an open hour with a scheduled Semester I class) selects a 1-hour slot (turning it green `SELECTED`); clicking a second later open hour extends the end time (stopping if an intervening hour is `BOOKED` or `BLOCKED`, while users can still edit exact times in the form below).
    - When a selected hour also has a Semester I class, display both the green `SELECTED` state and a `CLASS · <course_code>` pill, plus a non-blocking informational notice above the submit button (*"Selected time overlaps a Semester I scheduled class; verify the room is free before using."*).
    - Bottom color legend bar matching Figma p.7: `CLASS (SNAPSHOT)` (rose), `SELECTED` (green), `BOOKED` (amber), `OPEN` (white), `BLOCKED` (grey).
  - **Right (Selected Room Summary Card):**
    - Light-lavender frosted card matching Figma p.7: room selector dropdown grouped by block, `RoomTypeThumbnail`, room code, block/floor, bilingual name, room type, blocked warning banner (if `is_blocked`), and link to `/rooms/[code]`.
- **Bottom Card (`Booking Application` white card):**
  - Applicant summary row (read-only `Name` + `University Email` from session).
  - Editable `Date` (`min={minDate}`), `Start time` (`08:00–21:59`), `End time` (`08:01–22:00`), and `Purpose (optional)` (`e.g. Group project discussion / UMHACKATHON`).
  - Inline overlap conflict warning and booking confirmation banner (preserving `Navigate to room`, `View booking history`, and `View room details` links).
  - Action row: `← Back` (`/search`) and purple `Book Slot` submit button.

#### 5. My Bookings (`app/(protected)/bookings/history/page.tsx`) — Figma p.4
- Wrapped in `AppSidebarShell`.
- Header: `My bookings` + purple `+ New booking` button (`/bookings`).
- Interactive tab bar with live counts:
  - `Upcoming · N` (`status === "confirmed" && booking_date >= todayDate`)
  - `History · N` (`status === "confirmed" && booking_date < todayDate`)
  - `Cancelled · N` (`status === "cancelled" || status === "admin_blocked"`)
- Cards matching Figma p.4:
  - `RoomTypeThumbnail`, room code (link to `/rooms/[code]`), bilingual room name, `block · floor.name`, **booking date & formatted time range**, purpose (if provided), status badge (`Confirmed` emerald, `Cancelled` slate, `Admin blocked` rose), `Navigate` button (`/navigate?dest=...`), and 2-step `Cancel` control on upcoming confirmed bookings.

#### 6. Account (`app/account/page.tsx`) & Forbidden (`app/forbidden/page.tsx`)
- Wrapped in `AppSidebarShell`.
- Dark-violet profile card showing initials avatar, full name, email, role pill, quick navigation actions (`Book a room`, `My bookings`, `Admin overview` if admin), and restyled `SignOutButton`.

#### 7. Admin Suite (`app/admin/*`) — Figma p.5 + `sprint-3-admin`
- **`app/admin/layout.tsx`:** Verifies `requireAdmin()`, renders `AppSidebarShell` (removing the legacy light `AdminNav` top bar; adding compact dark-violet mobile sub-nav tabs inside admin pages so switching between `Overview`, `5.1 Rooms`, `5.3 Bookings & Blocks`, and `5.4 Utilization` is always 1 tap on phones too).
- **`/admin` (Admin Overview — Figma p.5):**
  - Header `Admin overview` (`Monitor rooms, bookings and faculty space.`) + range pill switcher (`Last 7 days` / `Next 7 days` via `?range=last7|next7`, default `last7`).
  - **4 KPI Cards** (dark obsidian-violet bordered cards with crisp typography):
    1. `TOTAL ROOMS`: `summary.totalRooms` (`Blok A & Blok B`)
    2. `UPCOMING BOOKINGS`: `summary.upcomingConfirmedBookings` (`Active blocks: N`)
    3. `UTILIZATION RATE`: `${report.averageUtilizationPercent}%` (`Merged bookings + classes`)
    4. `BOOKABLE ROOMS`: `summary.bookableRooms` (`Blocked: ${summary.blockedRooms}`)
  - **2-Column Analytics & Activity Row (`lg:grid-cols-12`, 7/5 split):**
    - **Left (`ROOM UTILIZATION`):** 7-day vertical violet-gradient pill bar chart (`M T W T F S S`) computed by a pure, unit-tested helper `computeDailyUtilizationSeries(...)` in `lib/admin/utilization.ts` from the real merged bookings + seeded timetables across the 7-day window. Displays daily percentage on hover/title and numeric value below/above bars, with link to full `/admin/utilization`.
    - **Right (`RECENT ACTIVITY` — Design Call, no schema timestamps required):** Split cleanly into two honest subsections inside the card so blocked rooms never hide bookings and no fake timestamps are invented:
      1. **Active room blocks** (shown when `blockedRooms > 0`): compact alert list of currently blocked rooms (`rooms.is_blocked = true`) displaying room code and `block_reason` (no fabricated event timestamp), linking to `/admin/bookings`.
      2. **Recent bookings & time blocks**: latest 6 rows from `bookings` ordered by `created_at desc` via `getAdminRecentActivity(limit = 6)` in `lib/admin/queries.ts`, showing violet/amber/slate status dots (`Confirmed · MM1`, `Admin block · BT1`, `Cancelled · DK1`), scheduled slot (`booking_date · start–end`), and `created_at` date, linking to `/admin/bookings`.
  - **Quick Module Strip:** Compact dark-violet cards linking directly to `/admin/rooms` (`5.1`), `/admin/bookings` (`5.3`), `/admin/utilization` (`5.4`), plus the honest deferred note for `5.2 Floor & Graph Management`.
- **`/admin/rooms` (`AdminRoomsManager.tsx`):** Preserve 100% of create/edit room form fields, filters, validation, and actions; restyle into dark-violet cards, accessible dark inputs, emerald/rose status badges, and violet primary buttons.
- **`/admin/bookings` (`AdminBookingsManager.tsx`):** Preserve 100% of whole-room block/unblock, time-slot admin block with atomic conflict override, and booking list/cancellation; restyle into dark-violet cards, badges, and tables.
- **`/admin/utilization` (`app/admin/utilization/page.tsx`):** Preserve date/block filters, quick-range pills, 5 summary cards, and per-room table; restyle with dark-violet cards and violet gradient utilization bars.

#### 8. Independent Navigation (`app/navigate/page.tsx`)
- Wrapped in `AppSidebarShell`.
- Restyles `NavigationWorkbench.tsx`, `DirectionsList.tsx`, and `QrScannerModal.tsx` into the dark-violet theme:
  - Route planner card (`bg-[#171422]/90 border-white/10`), violet `Scan QR checkpoint` button, styled dark selects, accessible step-free route checkbox, and `Swap` button.
  - Destination summary card in frosted lavender/dark-violet accent with `View room details` link.
  - `DirectionsList`: Dark glowing metric tiles (`Estimated time`, `Distance`, `Floors`) and numbered violet step badges.
  - `2D Floor Map`: Dark-violet dashed preview panel preserving route segment listing and honest awaiting-SVG message.
  - `QrScannerModal`: Dark glass dialog with crisp contrast and violet `Apply` CTA.

---

## 6. Builder Discretion (Left to Implementation Plan)

- Exact spacing scale, border-radius harmony, subtle transitions, and SVG icon paths.
- Internal helper decomposition (e.g., `lib/rooms/categories.ts` for room-type filter grouping, `lib/booking/tabs.ts` for booking history tab partitioning, and `computeDailyUtilizationSeries` in `lib/admin/utilization.ts`) with accompanying unit tests in `tests/`.
- Clean handling of `app/admin/loading.tsx`, `app/admin/error.tsx`, `app/navigate/loading.tsx`, `app/navigate/error.tsx`, `app/(protected)/bookings/loading.tsx`, and `app/(protected)/bookings/error.tsx` in the new dark-violet theme.
