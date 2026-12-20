# IndoorNavi
SAD Group FIN

## Local development

1. Copy `.env.example` to `.env.local` and set the Supabase project URL, anon/publishable key, and local site URL. Use the project URL itself (not its `/rest/v1` endpoint). Keep service-role keys server-only.
2. Install Node.js with npm, then install the locked dependencies with `npm ci` (use `npm.cmd ci` in Windows PowerShell if execution policy blocks `npm.ps1`).
3. Start the app with `npm run dev`.

The Supabase Auth project must allow email/password signup and have email confirmations disabled; this flow does not use confirmation callbacks. For local Supabase, these settings are in `supabase/config.toml`. Apply the migrations before testing registration.

## Room directory

The confirmed FCSIT directory is in `PROJECT_CONTEXT.md` §1.4. Apply all SQL migrations, then run `supabase/seed.sql` in the Supabase SQL Editor (or through the local Supabase seed workflow) to add the six floors and 45 directory entries. The seed is idempotent and uses the existing `block` text fields (`Blok A`, `Blok B`); no `blocks` table is required. Floor SVG paths are planned filenames until floor-plan assets are supplied.

The public home and `/search` pages provide live room suggestions and full search by room code and Malay/English names. Search terms are matched independently across the code and both names, so mixed-language queries such as `Makmal Micro` can find the same room. Selecting a suggestion opens its room details. Search, suggestions, and room detail pages require the bilingual-name migration and seed to be applied first. Weekly timetables are seeded separately from the supplied Semester I 2026/2027 PDF. Capacity, facilities, and live availability remain unavailable unless verified; an empty timetable does not establish availability.

## Authentication rules

- Signup and sign-in accept only `@siswa.um.edu.my` and `@um.edu.my` email addresses.
- New profiles receive the `student` role. Staff, lecturer, and admin roles require a trusted manual assignment; the email domain does not grant elevated permissions.
- Room search, maps, and navigation remain public. `/account` and `/bookings` require a session; `/admin` additionally requires the database `admin` role.
- Run `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build` to validate changes.

## Sprint 1 smoke test

Use a configured development Supabase project with all migrations and the seed applied. Use a university test account you control.

1. While signed out, search `MM1`, `Makmal Mikro`, `Micro Lab`, and `Makmal Micro`. Confirm that MM1 appears and opens its room details without requiring login.
2. Check the room's block, floor, and bilingual names against the confirmed directory. Check its weekly timetable against the supplied semester PDF. A room without entries must not be described as available.
3. Confirm that an unknown room code shows a useful not-found state and that an unmatched search shows an empty state.
4. Register the test account, confirm that it receives the student role, sign out, and sign back in. Confirm that invalid domains are rejected.
5. While signed out, confirm `/account` and `/bookings` require login. After login, confirm `/account` works and a student cannot access `/admin`. Sign out and confirm protected access is removed.
6. Repeat public search and room details at a 360px viewport; check that suggestions, links, and timetable scrolling remain usable.

Record results in `HANDOFF.md`. Automated tests do not replace these database and browser checks.
