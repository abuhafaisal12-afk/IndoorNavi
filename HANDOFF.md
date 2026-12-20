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
- **Database foundation:** Migrations define profiles, rooms, floors, map/navigation tables, bookings, timetables, and related RLS/schema rules.

## Not implemented yet

- **Maps and navigation:** No supplied floor-plan SVG assets, populated navigation graph, interactive map, routing/directions UI, QR deep-link flow, or QR scanner. The paths in seed data are planned filenames, not proof that the floor plans exist.
- **Bookings:** The database schema includes bookings and an overlap constraint, but booking availability UI, make/cancel actions, booking history, and Realtime updates are not implemented. `/bookings` currently has only its layout.
- **Admin tools:** `/admin` has a protected entry point, but room/floor/graph management, booking administration, and utilization reports are not implemented.
- **Live availability:** A timetable is not live occupancy. Do not infer availability from an empty timetable or present timetable data as current room status.
- **Room facts:** Capacity and facilities are not supplied for the directory and should remain unavailable unless verified from a trusted source.
- **Automated timetable refresh:** There is no live university timetable API or import workflow. The current schedule is a fixed semester seed.

## Known issues and follow-ups

1. `PROJECT_CONTEXT.md` now records Sprint 1 as implemented with verification pending. Close the sprint only after the remaining validation passes.
2. A placeholder-only `.env.example` is now supplied, and `.gitignore` preserves its exception while ignoring local environment files. The README uses `npm ci` for locked dependency installation and includes a Sprint 1 smoke-test procedure. Never commit real environment values.
3. Before exposing booking cancellation, review the booking update policy in the initial schema migration: the current own-row update policy does not constrain updates to a cancellation-only transition. Enforce the intended transition in the database or a trusted server-side operation.
4. The timetable is a manually supplied semester snapshot. Verify it against the current source before relying on it; rooms absent from the source remain unknown, not available. Do not add PDF-only rooms such as MM7, MM8, or MS1 to the confirmed directory without confirmation.
5. The bridge directory entries (`LINK-A-TO-B` and `LINK-B-TO-A`) are landmarks only; the physical connection still needs to be represented correctly in future graph data.
6. `.env.local` is a local ignored file. Do not inspect, copy, or commit its values.
7. The production build and end-to-end checks against a configured Supabase project have not been run; complete them before treating the app as deployment-verified.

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

On 2026-12-21, setup/documentation changes were reviewed with `git diff --check` and environment-file ignore checks. Runtime validation is blocked: Node.js and npm are not on PATH or in the standard Windows installation locations, and `node_modules` is absent. `npm.cmd ci` could not start because the command was not found. Tests, type-check, lint, production build, clean database setup, PDF comparison, and browser/Supabase smoke tests have not been rerun. No `.env.local` values were inspected.

On `sprint-1-room-details` immediately before merging into `main`:

- `npm.cmd test` — passed, 9 tests.
- `npm.cmd run typecheck` — passed.
- `npm.cmd run lint` — passed.
- Production build and end-to-end checks against a configured Supabase project were not run.

## Suggested next steps

1. Make Node.js and npm available, run `npm.cmd ci`, and rerun tests, type-check, lint, and production build. Verify a clean development database setup with migrations and seed data.
2. Smoke-test signup, sign-in, public search, and room details against Supabase; confirm seeded timetable entries against the source PDF.
3. Obtain and validate floor-plan assets and coordinates before implementing map and navigation features.
4. Before implementing bookings, tighten and test database authorization and cancellation transitions, then build availability, booking, and history flows.
5. Keep the project roadmap and this handoff aligned with future merges.
