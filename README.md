# IndoorNavi
SAD Group FIN

## Local development

1. Copy `.env.example` to `.env.local` and set the Supabase project URL, anon/publishable key, and local site URL. Use the project URL itself (not its `/rest/v1` endpoint). Keep service-role keys server-only.
2. Install dependencies with `npm install`.
3. Start the app with `npm run dev`.

The Supabase Auth project must allow email/password signup and have email confirmations disabled; this flow does not use confirmation callbacks. For local Supabase, these settings are in `supabase/config.toml`. Apply the migrations before testing registration.

## Authentication rules

- Signup and sign-in accept only `@siswa.um.edu.my` and `@um.edu.my` email addresses.
- New profiles receive the `student` role. Staff, lecturer, and admin roles require a trusted manual assignment; the email domain does not grant elevated permissions.
- Room search, maps, and navigation remain public. `/account` and `/bookings` require a session; `/admin` additionally requires the database `admin` role.
- Run `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build` to validate changes.
