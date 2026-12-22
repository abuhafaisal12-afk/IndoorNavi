# IndoorNavi handoff

Updated: 2026-12-22

## Current state

IndoorNavi is a Next.js App Router application using TypeScript, Tailwind CSS, and Supabase, deployed on Vercel (with Git integration and Production/Preview environment variables configured). The current increment on `main` covers authentication (`1.0`), public bilingual room search and room details with seeded Semester I timetables (`2.0`), and room booking availability, reservations, cancellation, and history (`4.0`).

Both Sprint 1 and Sprint 3 `4.0` (`sprint-3-bookings`) have been smoke-tested against live Supabase and Vercel deployments and merged cleanly into `main`. Completed feature branches have been cleaned up.

## Implemented

- **Authentication:** Supabase email/password signup, sign-in, and sign-out; only `@siswa.um.edu.my` and `@um.edu.my` addresses are accepted. New accounts receive the `student` role. Elevated roles require trusted manual assignment.
- **Access control:** Public room discovery is separate from authenticated `/account` and `/bookings` routes; `/admin` additionally checks the database admin role. Supabase migrations define profile creation, RLS policies, and the admin helper.
- **Room search:** Public search by room code and Malay/English names, including live suggestions. Mixed-language terms are matched across fields.
- **Directory and room details:** Seed data covers 45 confirmed rooms across six floors. Room detail pages show directory facts and a weekly timetable. The timetable display handles multi-hour and overlapping entries, and adds weekend columns when records exist.
- **Timetable source:** Semester I 2026/2027 data is based on the supplied room timetable PDF and is seeded for matching confirmed rooms. The migration and repeatable seed are in `supabase/migrations/` and `supabase/seed.sql`.
- **Bookings (4.0):** Public read-only availability by date on `/rooms/[code]` and `GET /api/bookings/availability` (uses `booking_availability` view without exposing user identity), authenticated `/bookings` workbench (`createBooking`), `/bookings/history` (`cancelBooking`), and Supabase Realtime subscription. Migration `supabase/migrations/202612210001_bookings_rules_and_rls.sql` marks all rooms bookable by default, tightens `bookings` RLS + triggers to enforce cancellation-only updates for non-admins, enforces `08:00`–`22:00` operating hours and 1-day lead time (`Asia/Kuala_Lumpur`) with no slot length limit, and adds `public.bookings` to `supabase_realtime`.
- **Database foundation:** Migrations define profiles, rooms, floors, map/navigation tables, bookings (including overlap exclusion constraint and cancellation-only triggers), timetables, and related RLS/schema rules.

## Not implemented yet

- **Maps and navigation (3.0):** Deferred awaiting floor-plan data. No supplied floor-plan SVG assets, populated navigation graph, interactive map, routing/directions UI, QR deep-link flow, QR scanner, or post-booking "Navigate to room" action yet. The paths in seed data are planned filenames, not proof that the floor plans exist.
- **Admin tools (5.0):** `/admin` has a protected entry point, but room CRUD (`5.1`), floor/graph/QR management (`5.2`, deferred with floor plans), booking override and room blocking (`5.3`), and utilization reports (`5.4`) are not implemented yet.
- **Live availability:** A timetable is not live occupancy. Do not infer availability from an empty timetable or present timetable data as current room status.
- **Room facts:** Capacity and facilities are not supplied for the directory and should remain unavailable unless verified from a trusted source.
- **Automated timetable refresh:** There is no live university timetable API or import workflow. The current schedule is a fixed semester seed.

## Known issues and follow-ups

1. Sprint 1 (`1.0`, `2.0`) and Sprint 3 `4.0` (Bookings) are verified as of 2026-12-22: automated checks (`test`, `typecheck`, `lint`, `build`) and live Vercel + Supabase smoke tests passed. Vercel Git integration and Production/Preview Supabase environment variables are configured.
2. A placeholder-only `.env.example` is supplied, and `.gitignore` preserves its exception (`!.env.example`) while ignoring local environment files. Note: running `vercel link` may append `.env*` to `.gitignore` — do not commit a trailing `.env*` after `!.env.example`. Never commit real environment values.
3. Currently all 45 rooms default to `is_bookable = true` per team decision for `4.0`. When implementing Admin `5.1` / `5.3`, admins will be able to toggle `is_bookable` and `is_blocked` (`block_reason`) per room.
4. The timetable is a manually supplied semester snapshot. Verify it against the current source before relying on it; rooms absent from the source remain unknown, not available. Do not add PDF-only rooms such as MM7, MM8, or MS1 to the confirmed directory without confirmation.
5. The bridge directory entries (`LINK-A-TO-B` and `LINK-B-TO-A`) are landmarks only; the physical connection still needs to be represented correctly in future graph data.
6. `.env.local` is a local ignored file. Do not inspect, copy, or commit its values.

## Local setup and commands

Follow `README.md` for Supabase configuration. Apply all migrations, then seed the directory and timetable data. Local Supabase Auth is configured with email confirmations disabled; a hosted project must be configured consistently for the current signup flow.

Commands from the repository root:

```powershell
npm.cmd install
npm.cmd run dev
npm.cmd test
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
```

Use the `.cmd` shim in Windows PowerShell if execution policy prevents running `npm.ps1`.

## Verification snapshot

On 2026-12-22 (Node.js `v24.17.0`, npm `11.13.0`, `node_modules` present):

- `npm.cmd test` — passed, 14 tests (0 failed; auth, bilingual search, timetable matrix, booking validation, and slot-conflict tests).
- `npm.cmd run typecheck` (`tsc --noEmit`) — passed.
- `npm.cmd run lint` (`eslint .`) — passed (0 errors, 0 warnings).
- `npm.cmd run build` (`next build`, Next.js 16.5.1 Turbopack) — passed (13/13 static pages generated).
- Sprint 1 clean DB setup, PDF comparison, and browser/Supabase smoke tests — confirmed working by the user.
- Sprint 3 (`4.0`) migration `202612210001_bookings_rules_and_rls.sql` and Vercel Preview + Supabase smoke tests (guest availability on `/rooms/[code]`, auth redirect, booking creation/lead-time/hours/overlap enforcement, Realtime updates, cancellation, history, and mobile viewport) — confirmed working by the user. No `.env.local` values were inspected.

## What to do next

1. **Build Sprint 3 Admin (`5.1`, `5.3`, `5.4`) on a new branch (e.g. `sprint-3-admin`):** These modules have no dependency on floor-plan SVGs and can proceed immediately:
   - **5.1 Room CRUD (`/admin/rooms`):** Add/edit room details (`name_ms`, `name_en`, `room_type`, `capacity`, `facilities`, `is_bookable`).
   - **5.3 Booking override & room blocking (`/admin/bookings`):** Toggle `rooms.is_blocked` / `block_reason`, create `admin_blocked` time blocks, and view/cancel/override any user booking.
   - **5.4 Utilization report (`/admin/utilization`):** Summarize room usage across confirmed bookings and seeded timetable hours.
2. **Collect & validate floor-plan data (required before Sprint 2):**
   - Supply per-floor SVG files for `Blok A` and `Blok B` (`Aras Bawah` / 0, `Aras Dua` / 2, `Aras Tiga` / 3) with room polygon/path IDs (`svg_element_id`) and walkable graph coordinates (`map_nodes`, `map_edges`, `qr_checkpoints`), including the physical bridge connecting `LINK-A-TO-B` (`Blok A`, `Aras Dua`) ↔ `LINK-B-TO-A` (`Blok B`, `Aras Tiga`).
3. **Implement Sprint 2 Navigation (`3.0`) + Admin `5.2` once floor plans are ready:**
   - Interactive 2D SVG map (`react-zoom-pan-pinch`), `ngraph.path` multi-floor/cross-block routing, landmark directions, walking-time estimates, QR deep links (`/navigate?start=`) + optional `html5-qrcode` scanner, timetable → room links (`3.5`), post-booking "Navigate to room" button, and Admin `5.2` floor/graph/QR management.
