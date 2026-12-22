# IndoorNavi handoff

Updated: 2026-12-21

## Current state

IndoorNavi is a Next.js App Router application using TypeScript and Supabase. The current increment covers authentication, public bilingual room search, room details, and a seeded room directory with timetable information.

The latest `sprint-1-room-details` work, including the timetable-grid improvements, has been merged into `main`. The merge was clean. The main branch now includes the changes that were previously only on that sprint branch.

## Implemented

- **Authentication:** Supabase email/password signup, sign-in, and sign-out; only `@siswa.um.edu.my` and `@um.edu.my` addresses are accepted. New accounts receive the `student` role. Elevated roles require trusted manual assignment.
- **Access control:** Public room discovery is separate from authenticated `/account` and `/bookings` routes; `/admin` additionally checks the database admin role. Supabase migrations define profile creation, RLS policies, and the admin helper.
- **Room search:** Public search by room code and Malay/English names, including live suggestions. Mixed-language terms are matched across fields.
- **Directory and room details:** Seed data covers 45 confirmed rooms across six floors. Room detail pages show directory facts and a weekly timetable. The timetable display handles multi-hour and overlapping entries, and adds weekend columns when records exist.
- **Timetable source:** Semester I 2026/2027 data is based on the supplied room timetable PDF and is seeded for matching confirmed rooms. The migration and repeatable seed are in `supabase/migrations/` and `supabase/seed.sql`.
- **Bookings (4.0, on `sprint-3-bookings`):** Public read-only availability by date on `/rooms/[code]` and `GET /api/bookings/availability` (uses `booking_availability` view without exposing user identity), authenticated `/bookings` workbench (`createBooking`), `/bookings/history` (`cancelBooking`), and Supabase Realtime subscription. Migration `supabase/migrations/202612210001_bookings_rules_and_rls.sql` marks all rooms bookable by default, tightens `bookings` RLS + triggers to enforce cancellation-only updates for non-admins, enforces `08:00`–`22:00` operating hours and 1-day lead time (`Asia/Kuala_Lumpur`) with no slot length limit, and adds `public.bookings` to `supabase_realtime`.
- **Database foundation:** Migrations define profiles, rooms, floors, map/navigation tables, bookings (including overlap exclusion constraint and cancellation-only triggers), timetables, and related RLS/schema rules.

## Not implemented yet

- **Maps and navigation:** No supplied floor-plan SVG assets, populated navigation graph, interactive map, routing/directions UI, QR deep-link flow, or QR scanner. The paths in seed data are planned filenames, not proof that the floor plans exist.
- **Bookings live verification:** `4.0` booking workflows and `202612210001_bookings_rules_and_rls.sql` are implemented on `sprint-3-bookings`, but have not yet been smoke-tested against a live Supabase instance after applying the new migration.
- **Admin tools:** `/admin` has a protected entry point, but room/floor/graph management (`5.1`–`5.2`), booking administration (`5.3`), and utilization reports (`5.4`) are not implemented.
- **Live availability:** A timetable is not live occupancy. Do not infer availability from an empty timetable or present timetable data as current room status.
- **Room facts:** Capacity and facilities are not supplied for the directory and should remain unavailable unless verified from a trusted source.
- **Automated timetable refresh:** There is no live university timetable API or import workflow. The current schedule is a fixed semester seed.

## Known issues and follow-ups

1. Sprint 1 is verified as of 2026-12-21: automated checks (`test`, `typecheck`, `lint`, `build`) passed on `main`, and the user confirmed clean database setup, PDF comparison, and the Sprint 1 browser/Supabase smoke tests passed. Vercel deployment and shadcn/ui adoption remain unverified.
2. A placeholder-only `.env.example` is supplied, and `.gitignore` preserves its exception while ignoring local environment files. The README uses `npm ci` for locked dependency installation and includes the Sprint 1 smoke-test procedure. Never commit real environment values.
3. Migration `202612210001_bookings_rules_and_rls.sql` tightens `bookings` RLS and adds database triggers for cancellation-only updates and booking rules. Apply this migration to your Supabase project and smoke-test booking creation, overlap rejection, and cancellation before merging `sprint-3-bookings`.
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

On 2026-12-21, on `sprint-3-bookings` (Node.js `v24.17.0`, npm `11.13.0`, `node_modules` present):

- `npm.cmd test` — passed, 14 tests (0 failed; includes 5 new booking validation and slot-conflict tests).
- `npm.cmd run typecheck` (`tsc --noEmit`) — passed.
- `npm.cmd run lint` (`eslint .`) — passed (0 errors, 0 warnings).
- `npm.cmd run build` (`next build`, Next.js 16.5.1 Turbopack) — passed (13/13 static pages generated).
- Sprint 1 clean DB setup, PDF comparison, and browser/Supabase smoke tests — previously confirmed working by the user on `main`.
- Sprint 3 (`4.0`) live Supabase smoke test after applying `202612210001_bookings_rules_and_rls.sql`, Vercel deployment, and shadcn/ui adoption have not been verified yet. No `.env.local` values were inspected.

## Suggested next steps

1. Apply `supabase/migrations/202612210001_bookings_rules_and_rls.sql` to your Supabase project and smoke-test guest availability on `/rooms/[code]`, creating/overlapping/cancelling bookings on `/bookings` and `/bookings/history`, and mobile layout at `360px`.
2. Proceed with Sprint 3 Admin (`5.1` Room CRUD, `5.3` Booking override / room blocking, `5.4` Utilization report) while awaiting floor-plan assets.
3. Obtain and validate floor-plan SVG assets and coordinates before implementing Sprint 2 map/navigation (`3.0`) and Admin `5.2` (including the `LINK-A-TO-B` ↔ `LINK-B-TO-A` bridge connection).
4. Verify Vercel deployment when ready to ship.
