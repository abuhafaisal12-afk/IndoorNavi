# IndoorNavi
SAD Group FIN

## Local development

1. Copy `.env.example` to `.env.local` and set the Supabase project URL, anon/publishable key, and local site URL. Use the project URL itself (not its `/rest/v1` endpoint). Keep service-role keys server-only.
2. Install dependencies with `npm install`.
3. Start the app with `npm run dev`.

The Supabase Auth project must allow email/password signup and have email confirmations disabled; this flow does not use confirmation callbacks. For local Supabase, these settings are in `supabase/config.toml`. Apply the migrations before testing registration.

## Room directory

The confirmed FCSIT directory is in `PROJECT_CONTEXT.md` §1.4. Apply all SQL migrations, then run `supabase/seed.sql` in the Supabase SQL Editor (or through the local Supabase seed workflow) to add the six floors and 45 directory entries. The seed is idempotent and uses the existing `block` text fields (`Blok A`, `Blok B`); no `blocks` table is required. Floor SVG paths are planned filenames until floor-plan assets are supplied.

The public home and `/search` pages provide live room suggestions and full search by room code and Malay/English names. Search terms are matched independently across the code and both names, so mixed-language queries such as `Makmal Micro` can find the same room. Selecting a suggestion opens its room details. Search, suggestions, and room detail pages require the bilingual-name migration and seed to be applied first. Capacity, facilities, timetable, and live availability are not included in the directory data and are shown as unavailable rather than fabricated.

## Authentication rules

- Signup and sign-in accept only `@siswa.um.edu.my` and `@um.edu.my` email addresses.
- New profiles receive the `student` role. Staff, lecturer, and admin roles require a trusted manual assignment; the email domain does not grant elevated permissions.
- Room search, maps, and navigation remain public. `/account` and `/bookings` require a session; `/admin` additionally requires the database `admin` role.
- Run `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build` to validate changes.
