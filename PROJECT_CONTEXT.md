# PROJECT_CONTEXT.md — FCSIT Indoor Navigator (FIN)

> Authoritative context for any AI coding agent (Claude Code, Cursor, etc.) working in this repository.
> If a request conflicts with this file, **ask before deviating**. Do not invent requirements that are not listed here.

---

## 1. Executive Summary & Domain Glossary

### 1.1 Summary
**FCSIT Indoor Navigator (FIN)** is a mobile-first web application for the Faculty of Computer Science and Information Technology (FCSIT/FSKTM). It works like a shopping-mall directory map: users search for a room, see its details and live availability, optionally book it (discussion rooms), and get a step-by-step indoor route to it across floors and blocks.

**Core end-to-end workflow:** `Find a room → Check availability → Book it → Navigate to it`

- **Course context:** WIA2006 System Analysis and Design (group "Ash & Co.")
- **Problem:** FCSIT has two blocks, multiple floors and hard-to-decode room codes. New, exchange and international students, visitors and lecturers get lost. Existing options (asking around, reading signs, walking in to check occupancy, asking staff to approve and record bookings) are slow and unreliable.
- **Objectives:**
  1. Build a navigation system to locate tutorial rooms and labs.
  2. Provide an interactive map with room search and step-by-step path guidance.
  3. Provide useful room information (type, capacity, facilities, status).
  4. Evaluate usability with FCSIT students and visitors.

### 1.2 Team
| Member | Role |
|---|---|
| Aleeya Nazirah binti Jamil (24001115) | Project Manager / Team Lead |
| Mohammad Farhad Zidane bin Mohammad Firdaus | System Analyst |
| Abu Hanifah bin Faisal | Full-Stack Programmer |
| Alliyana binti Abdul Rahman | UI/UX Designer |
| Natasha Adilla binti Hishamsuri | QA Engineer |

### 1.3 Domain Glossary
| Term | Meaning |
|---|---|
| FCSIT / FSKTM | Faculty of Computer Science and Information Technology |
| Block | One of the two faculty buildings: `Blok A` or `Blok B`. The blocks are connected by a bridge between Block A's `Aras Dua` and Block B's `Aras Tiga`. |
| Floor | One of three confirmed levels in each block: `Aras Bawah` (Ground Floor, level 0), `Aras Dua` (Second Floor, level 2), or `Aras Tiga` (Third Floor, level 3). There is no `Aras Satu`. |
| Room code | A directory identifier such as `BK1`, `MM1`, `BT1`, or `LAB-AI`. Search must support the code and both Malay and English room names. |
| Room type | Tutorial room, lab, discussion room, etc. (stored in `rooms.room_type`). |
| Discussion room | Bookable room. Only discussion rooms support booking (`4.0`). |
| Map node | A point on the walkable navigation graph (room door, corridor junction, stair, lift, entrance, QR checkpoint). |
| Map edge | A walkable connection between two nodes with a distance (used for routing and walking-time estimates). |
| Landmark | A recognizable feature (lift, stairs, lab, main entrance, or inter-block bridge) used in human-readable directions. |
| QR checkpoint | A physical QR code at a known location encoding a deep link, e.g. `/navigate?start=QR_BK_L1`, used to set the user's starting point. |
| Occupancy | Whether a room is in use, from bookings or class timetable. |
| FDD | Functional Decomposition Diagram (source of the 5 modules). |
| DFD / Diagram 0 | Data Flow Diagram (source of data stores D1–D3). |

### 1.4 Confirmed FCSIT Directory

The following bilingual room directory and level names are confirmed from the faculty directory boards. Use these exact codes, names, block assignments, and floor labels in search and seed data. Keep the Malay and English names searchable independently.

Both blocks have these levels only:

| `floors.level` | Malay floor name | English description |
|---:|---|---|
| 0 | Aras Bawah | Ground Floor |
| 2 | Aras Dua | Second Floor |
| 3 | Aras Tiga | Third Floor |

There is **no Aras Satu**. Do not renumber Aras Dua or Aras Tiga as consecutive levels.

#### Blok A

| Floor | Code | Malay name | English name | Type / note |
|---|---|---|---|---|
| Aras Bawah | `PEJABAT-DEKAN-A` | Pejabat Dekan | Dean's Office | Office |
| Aras Bawah | `BK1` | Bilik Kuliah 1 | Lecture Room 1 | Lecture Room |
| Aras Bawah | `PEJABAT-DEKAN-2` | Pejabat Dekan 2 | Dean's Office 2 | Office |
| Aras Bawah | `THE-CUBES` | The Cubes | The Cubes | Common Area / Discussion Space |
| Aras Dua | `BILIK-TEKNIKAL-A` | Bilik Teknikal | Technical Room | Facility |
| Aras Dua | `MM1` | Makmal Mikro 1 (MM1) | Micro Lab 1 (MM1) | Lab |
| Aras Dua | `LAB-COMP-TECH` | Makmal Penyelidikan Teknologi Komputer | Computer Technology Research Lab | Research Lab |
| Aras Dua | `MM2` | Makmal Mikro 2 (MM2) | Micro Lab 2 (MM2) | Lab |
| Aras Dua | `LAB-ADVANCED` | Makmal Lanjutan | Advanced Lab | Lab |
| Aras Dua | `CCNA` | Makmal CCNA | CCNA Lab | Lab |
| Aras Dua | `PEKOM` | Bilik PEKOM | PEKOM Room | Student Room |
| Aras Dua | `PG-LOUNGE` | Ruang Pelajar Ijazah Tinggi | Postgraduate Lounge | Lounge |
| Aras Dua | `STAFF-LOUNGE` | Ruang Staf | Staff Lounge | Lounge |
| Aras Dua | `LINK-A-TO-B` | Laluan ke Blok B | Link to Block B | Bridge / Landmark |
| Aras Dua | `SURAU-P` | Surau Perempuan | Female Prayer Room | Prayer Room |
| Aras Tiga | `BK2` | Bilik Kuliah 2 | Lecture Room 2 | Lecture Room |
| Aras Tiga | `BMF` | Bilik Mesyuarat Fakulti | Faculty Meeting Room | Meeting Room |
| Aras Tiga | `BS1` | Bilik Seminar 1 | Seminar Room 1 | Seminar Room |
| Aras Tiga | `BS2` | Bilik Seminar 2 | Seminar Room 2 | Seminar Room |
| Aras Tiga | `LAB-ROBOTIK` | Makmal Robotik | Robotic Lab | Lab |
| Aras Tiga | `SURAU-L` | Surau Lelaki | Male Prayer Room (Staff Use Only) | Prayer Room |

#### Blok B

| Floor | Code | Malay name | English name | Type / note |
|---|---|---|---|---|
| Aras Bawah | `BILIK-TEKNIKAL-B` | Bilik Teknikal | Technical Room | Facility |
| Aras Bawah | `AI4U` | Makmal AI4U | AI4U Lab | Lab |
| Aras Bawah | `MM3` | Makmal Mikro 3 (MM3) | Micro Lab 3 (MM3) | Lab |
| Aras Bawah | `MM4` | Makmal Mikro 4 (MM4) | Micro Lab 4 (MM4) | Lab |
| Aras Bawah | `DK1` | Dewan Kuliah 1 | Lecture Hall 1 | Lecture Hall |
| Aras Bawah | `DK2` | Dewan Kuliah 2 | Lecture Hall 2 | Lecture Hall |
| Aras Bawah | `MM6` | Makmal Mikro 6 (MM6) | Micro Lab 6 (MM6) | Lab |
| Aras Bawah | `BT1` | Bilik Tutorial 1 | Tutorial Room 1 | Tutorial Room |
| Aras Bawah | `BT2` | Bilik Tutorial 2 | Tutorial Room 2 | Tutorial Room |
| Aras Bawah | `BT3` | Bilik Tutorial 3 | Tutorial Room 3 | Tutorial Room |
| Aras Bawah | `BT4` | Bilik Tutorial 4 | Tutorial Room 4 | Tutorial Room |
| Aras Bawah | `BT5` | Bilik Tutorial 5 | Tutorial Room 5 | Tutorial Room |
| Aras Bawah | `BT6` | Bilik Tutorial 6 | Tutorial Room 6 | Tutorial Room |
| Aras Dua | `LAB-CSN` | Makmal Penyelidikan Sistem Komputer & Rangkaian | Computer Systems & Network Research Lab | Research Lab |
| Aras Dua | `LAB-VLSI` | Makmal Penyelidikan VLSI | VLSI Research Lab | Research Lab |
| Aras Dua | `UG-LOUNGE` | Ruang Pelajar Ijazah Dasar | Undergraduate Lounge | Lounge |
| Aras Dua | `BS3` | Bilik Seminar 3 | Seminar Room 3 | Seminar Room |
| Aras Dua | `LAB-AI` | Makmal Penyelidikan Kepintaran Buatan | Artificial Intelligence Research Lab | Research Lab |
| Aras Dua | `LAB-HCI` | Makmal Penyelidikan Interaksi Komputer Insani | Human Computer Interaction Research Lab | Research Lab |
| Aras Dua | `LAB-MM` | Makmal Penyelidikan Multimedia | Multimedia Research Lab | Research Lab |
| Aras Dua | `LAB-IS` | Makmal Penyelidikan Sistem Maklumat | Information System Research Lab | Research Lab |
| Aras Tiga | `STROUSTRUP-1` | Makmal Stroustrup 1 | Stroustrup Lab 1 | Lab |
| Aras Tiga | `STROUSTRUP-2` | Makmal Penyelidikan Stroustrup 2 | Stroustrup Research Lab 2 | Research Lab |
| Aras Tiga | `LINK-B-TO-A` | Laluan ke Blok A | Link to Block A | Bridge / Landmark |

The cross-block bridge connects `LINK-A-TO-B` (Blok A, Aras Dua) to `LINK-B-TO-A` (Blok B, Aras Tiga). Treat it as one physical connection in future map graph data; do not assume room coordinates or graph nodes from this directory alone.

#### Directory data and schema requirements

- The initial schema stored `rooms.name` as one text field. Migration `202612100001_room_search_bilingual_names.sql` adds nullable `name_ms` and `name_en` columns while retaining `name` for compatibility. Room search matches `code`, `name_ms`, and `name_en`; seed `name` with the Malay value during the compatibility period.
- `rooms.block` and `floors.block` store the confirmed block names. The current schema has no `blocks` table; do not seed one unless a schema migration introduces it.
- The directory provides room types and special-use notes, but not capacities, facilities, SVG identifiers, coordinates, or timetables. Leave missing details unset or source them separately; do not invent them.
- The Semester I 2026/2027 timetable data is sourced separately from `JADUAL WAKTU MENGIKUT BILIK SEM 1 26-27-SEPTV3.pdf`. Only schedule labels matching the confirmed directory are seeded. The PDF also includes MM7, MM8, and MS1, which are not in the confirmed directory; do not create or map room records for them without confirmation.
- A room with no timetable entry has unknown schedule information; this does not mean the room is available. Staff rooms may legitimately have no timetable.
- `LINK-A-TO-B` and `LINK-B-TO-A` are bridge landmarks, not a substitute for navigation graph nodes and edges. The graph connection belongs to the navigation sprint.

---

## 2. Tech Stack & Architectural Conventions

### 2.1 Stack
| Concern | Choice |
|---|---|
| Hosting / CI/CD | **Vercel** (automatic deploys, serverless/edge functions) |
| Framework | **Next.js (App Router)** + **TypeScript** (strict) |
| Styling / UI | **Tailwind CSS** + **shadcn/ui** (mobile-first) |
| Backend / DB / Auth | **Supabase** (PostgreSQL, Supabase Auth, Row Level Security, Realtime) |
| 2D map | Interactive **SVG** floor plans per block/floor, wrapped in **`react-zoom-pan-pinch`** |
| Pathfinding | **`ngraph.path`** (A* / Dijkstra) over a graph of rooms, corridors, stairs/lifts, block connectors and QR checkpoints |
| QR | URL deep links in printed QR codes (native phone camera, no permissions) + optional in-app scanning with **`html5-qrcode`** |

### 2.2 Next.js Conventions
- **Server Components by default.** Add `"use client"` only for interactivity (map pan/zoom, forms, Realtime subscriptions, QR scanner).
- Data fetching and mutations: Server Components, Server Actions, or Route Handlers using the **server** Supabase client. Never expose service-role keys to the client.
- Keep client components small and leaf-level. Pass serializable props from server parents.
- Use `loading.tsx` / `error.tsx` per route segment. Use `Suspense` for slow panels.
- Validate all inputs (Server Actions / Route Handlers) with **Zod**.
- URL is the source of truth for shareable state (`/navigate?start=...&dest=...`).
- Route groups are used per module (see §3).

### 2.3 Supabase Setup
- `lib/supabase/client.ts`: browser client (anon key) for Client Components and Realtime.
- `lib/supabase/server.ts`: server client using `@supabase/ssr` with cookies, for Server Components/Actions/Handlers.
- `lib/supabase/middleware.ts` + root `middleware.ts`: refresh session; gate protected routes (`/bookings`, `/admin`).
- Generate DB types with `supabase gen types typescript` into `types/database.ts`. Never hand-write DB row types.
- Migrations live in `supabase/migrations/`. **Every schema change is a migration**; never edit the DB only through the dashboard.

### 2.4 Security & RLS Rules
- **RLS enabled on every table.** No table without policies.
- Role source: `profiles.role` (`student` | `lecturer` | `admin`). Use a `SECURITY DEFINER` helper such as `public.is_admin()` in policies. Do not trust client-supplied roles.
- Read-only public data (guest-readable): `rooms`, `floors`, `map_nodes`, `map_edges`, `qr_checkpoints`, `timetables`, and **booking availability** (time slots only, no user identity).
- Bookings: users can `SELECT`/`INSERT`/`UPDATE (cancel)` only their own rows. Admins can access all. Guests cannot write.
- Booking conflicts must be enforced **in the database** (exclusion constraint or transactional RPC), not only in UI code.
- Admin write operations (rooms, floors, graph, blocks) are admin-only via RLS **and** re-checked server-side.

### 2.5 Map Architecture (SVG + `ngraph.path`)
- One SVG per block/floor in `public/maps/` (e.g. `block-a-floor-1.svg`). Each room is a `<path>`/`<polygon>` with an `id` that matches `rooms.svg_element_id`.
- Map UI component loads the SVG, applies state classes (selected, route, blocked, occupied), and handles room clicks, wrapped in `react-zoom-pan-pinch`.
- **Navigation graph** is stored in DB (`map_nodes`, `map_edges`) and loaded into `ngraph.graph` in `lib/routing/graph.ts`. Build once per session or cache, and invalidate when admin edits layouts.
- Edges are weighted by distance. Inter-floor edges (stairs/lifts) carry a configurable penalty. Lifts and stairs are node types, so accessibility preferences can be added later.
- **Route output** (`lib/routing/route.ts`) returns: ordered node IDs, per-floor polyline segments, total distance, estimated walking time, and a list of direction steps.
- **Step generation** (`lib/routing/directions.ts`): turn-by-turn text derived from node/edge geometry, enriched with landmark labels (lifts, stairs, labs, entrances). Example: "Walk past the lift, turn left, take the stairs to Level 2."
- **Walking time** = `sum(edge.distance) / walking_speed` plus fixed penalties for stairs/lifts. Keep the speed and penalties as named constants in `lib/routing/constants.ts`.
- Route rendering: animated SVG path overlay per floor, with floor switcher when the route spans floors or blocks.

---

## 3. Recommended Repository Structure

Mapped to the five functional modules from the FDD.

```
.
├── PROJECT_CONTEXT.md
├── middleware.ts                      # session refresh + route protection
├── app/
│   ├── layout.tsx
│   ├── page.tsx                       # landing: search + map entry
│   ├── (auth)/                        # 1.0 Manage User Access
│   │   ├── login/page.tsx
│   │   └── actions.ts                 # signIn / signOut server actions
│   ├── (public)/
│   │   ├── search/page.tsx            # 2.0 Search room
│   │   ├── rooms/[code]/page.tsx      # 2.2 View room information
│   │   └── navigate/page.tsx          # 3.0 Navigate (reads ?start=&dest=)
│   ├── (protected)/
│   │   └── bookings/                  # 4.0 Book Room
│   │       ├── page.tsx               # 4.1 availability by time slot
│   │       ├── history/page.tsx       # 4.4 history
│   │       └── actions.ts             # 4.2 make / 4.3 cancel
│   ├── admin/                         # 5.0 Administer System (admin only)
│   │   ├── rooms/                     # 5.1
│   │   ├── floors/                    # 5.2 layouts, nodes/edges, QR anchors
│   │   ├── bookings/                  # 5.3 manage/block
│   │   └── utilization/page.tsx       # 5.4
│   └── api/
│       └── timetable/import/route.ts  # admin JSON import for timetables
├── components/
│   ├── ui/                            # shadcn/ui primitives
│   ├── auth/
│   ├── search/                        # SearchBar, ResultList
│   ├── rooms/                         # RoomInfoPanel, RoomDrawer
│   ├── map/                           # FloorMap, RoomPolygon, RouteOverlay, FloorSwitcher
│   ├── navigation/                    # StartPointPicker, DirectionsList, QrScanner
│   ├── booking/                       # SlotGrid, BookingForm, BookingList
│   └── admin/
├── lib/
│   ├── supabase/                      # client.ts, server.ts, middleware.ts
│   ├── routing/                       # graph.ts, route.ts, directions.ts, constants.ts
│   ├── booking/                       # conflict checks, slot helpers
│   ├── domain/                        # room-codes.ts, constants
│   ├── validation/                    # Zod schemas
│   └── utils.ts
├── public/
│   └── maps/                          # per block/floor SVGs
├── types/
│   ├── database.ts                    # generated by Supabase CLI
│   └── domain.ts                      # app-level types (Route, Step, Slot...)
├── supabase/
│   ├── migrations/
│   ├── seed.sql                       # rooms, floors, graph, mock timetables
│   └── config.toml
├── tests/                             # unit (routing, booking) + e2e
└── .env.example
```

---

## 4. Personas & Role-Based Permissions Matrix

### 4.1 Personas
- **Guest / Visitor / New or Exchange Student:** needs to find a room quickly, with no account.
- **Authenticated User (student, lecturer):** all guest abilities plus booking discussion rooms and viewing history.
- **Admin (FCSIT staff):** maintains room data, floor layouts, bookings and reports.

### 4.2 Permissions
Authentication is delegated to Supabase Auth (university/email login), modelled as the external "UM Auth System" (`Verification request → Authentication result`).

| Capability | Guest | Authenticated User | Admin |
|---|:--:|:--:|:--:|
| Search rooms (2.1) | ✅ | ✅ | ✅ |
| View room info & status (2.2) | ✅ | ✅ | ✅ |
| View 2D map (3.1) | ✅ | ✅ | ✅ |
| Set start point / scan QR (3.2) | ✅ | ✅ | ✅ |
| Generate route, directions, walk time (3.3, 3.4, 3.6) | ✅ | ✅ | ✅ |
| Timetable → room link (3.5) | ✅ | ✅ | ✅ |
| View availability by time slot (4.1) | ✅ (read-only) | ✅ | ✅ |
| Make booking (4.2) | ❌ | ✅ | ✅ |
| Cancel booking (4.3) | ❌ | ✅ (own only) | ✅ (any) |
| View booking history (4.4) | ❌ | ✅ (own only) | ✅ (all) |
| Add/update rooms (5.1) | ❌ | ❌ | ✅ |
| Manage floor layouts, graph, QR (5.2) | ❌ | ❌ | ✅ |
| Manage/override bookings, block rooms (5.3) | ❌ | ❌ | ✅ |
| Utilization report (5.4) | ❌ | ❌ | ✅ |

> Guests must **never** be forced to log in to search, view details, scan QR or navigate.

---

## 5. Core User Flows

**Flow A: Search → Navigate**
1. User opens `/` and types a code/name (`MM7`, `ML`...).
2. Search results (`2.1`) → select room → Room info panel/drawer (`2.2`): type, capacity, facilities, live status, active timetable.
3. Tap **Navigate** → start-point picker (`3.2`: choose a room/entrance or scan QR).
4. Route generated (`3.3`) → multi-floor overlay on map, step-by-step landmark directions (`3.4`), walking time (`3.6`).

**Flow B: QR deep link**
1. User scans a physical QR with the native camera → opens `/navigate?start=QR_BK_L1`.
2. App resolves `qr_checkpoints.code` → `map_nodes` start point, shows the map at that floor.
3. User searches/selects a destination → Flow A step 4.

**Flow C: Timetable lookup**
1. User views a class timetable entry (`3.5`) → taps its room link → Room info → Navigate.

**Flow D: Check availability → Book → Navigate**
1. User opens a discussion room → views slots (`4.1`).
2. Unauthenticated → redirected to `/login?next=...` → returns.
3. Selects slot → `4.2` Make booking. Server validates and the DB enforces no overlap → status `confirmed`. Realtime updates other viewers' slot grids.
4. Confirmation screen offers **Navigate to room** (Flow A step 3).
5. User can cancel (`4.3`) or review history (`4.4`).

**Flow E: Admin**
1. Admin logs in → `/admin`.
2. Updates room info (`5.1`), edits floor/graph/QR anchors (`5.2`), blocks rooms or overrides bookings (`5.3`), views utilization (`5.4`).

---

## 6. Initial PostgreSQL / Supabase Schema

> ⚠️ **Initial schema, subject to final ERD / Data Dictionary alignment.** Do not treat column names as final without confirming against the ERD. Changes must go through migrations.

### 6.1 Supporting: `profiles`
```sql
create type user_role as enum ('student', 'lecturer', 'admin');

create table profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  role        user_role not null default 'student',
  created_at  timestamptz not null default now()
);
```

### 6.2 D2 Floor map: `floors`, `map_nodes`, `map_edges`, `qr_checkpoints`
```sql
create table floors (
  id           uuid primary key default gen_random_uuid(),
  block        text not null,                 -- block identifier (TBD naming)
  level        int  not null,
  name         text,
  svg_path     text not null,                 -- e.g. /maps/block-a-floor-1.svg
  svg_width    numeric, svg_height numeric,
  unique (block, level)
);

create type node_type as enum
  ('room_door','corridor','junction','stairs','lift','entrance','block_connector','qr_checkpoint');

create table map_nodes (
  id          uuid primary key default gen_random_uuid(),
  floor_id    uuid not null references floors(id) on delete cascade,
  x           numeric not null,
  y           numeric not null,
  node_type   node_type not null,
  landmark_label text                           -- used in directions, e.g. 'Lift A'
);

create table map_edges (
  id            uuid primary key default gen_random_uuid(),
  from_node_id  uuid not null references map_nodes(id) on delete cascade,
  to_node_id    uuid not null references map_nodes(id) on delete cascade,
  distance      numeric not null check (distance >= 0),   -- metres (or consistent unit)
  is_bidirectional boolean not null default true,
  unique (from_node_id, to_node_id)
);

create table qr_checkpoints (
  id        uuid primary key default gen_random_uuid(),
  code      text unique not null,               -- e.g. 'QR_BK_L1'
  node_id   uuid not null references map_nodes(id) on delete cascade,
  label     text
);
```

### 6.3 D1 Room: `rooms`
```sql
create table rooms (
  id              uuid primary key default gen_random_uuid(),
  code            text unique not null,         -- e.g. 'MM7'
  name            text,                         -- legacy display name, retained for compatibility
  name_ms         text,                         -- added by bilingual room search migration
  name_en         text,                         -- added by bilingual room search migration
  block           text not null,
  floor_id        uuid not null references floors(id),
  room_type       text not null,                -- tutorial | lab | discussion | ...
  capacity        int,
  facilities      text[] default '{}',
  is_bookable     boolean not null default false,
  svg_element_id  text,                         -- matches id in floor SVG
  graph_node_id   uuid references map_nodes(id),
  is_blocked      boolean not null default false,
  block_reason    text
);
```

### 6.4 D3 Booking: `bookings`
```sql
create type booking_status as enum ('confirmed', 'cancelled', 'admin_blocked');

create extension if not exists btree_gist;

create table bookings (
  id            uuid primary key default gen_random_uuid(),
  room_id       uuid not null references rooms(id),
  user_id       uuid references profiles(id),   -- null allowed for admin_blocked
  booking_date  date not null,
  start_time    time not null,
  end_time      time not null,
  purpose       text,
  status        booking_status not null default 'confirmed',
  created_at    timestamptz not null default now(),
  check (end_time > start_time),
  -- prevent overlapping active bookings for the same room/date
  exclude using gist (
    room_id with =,
    booking_date with =,
    tsrange(booking_date + start_time, booking_date + end_time) with &&
  ) where (status <> 'cancelled')
);
```

### 6.5 Supporting: `timetables`
```sql
create table timetables (
  id           uuid primary key default gen_random_uuid(),
  room_id      uuid not null references rooms(id),
  course_code  text not null,
  title        text,
  day_of_week  int  not null check (day_of_week between 1 and 7),
  start_time   time not null,
  end_time     time not null,
  lecturer     text,
  semester     text
);
```
- The Timetable System is an **external data source**. FIN has no live university API. Semester I 2026/2027 entries are seeded from the supplied room timetable PDF; future schedule data should be sourced separately and must not be inferred from missing entries.

### 6.6 RLS Summary
| Table | Guest | User | Admin |
|---|---|---|---|
| `rooms`, `floors`, `map_*`, `qr_checkpoints`, `timetables` | read | read | read/write |
| `bookings` | read availability only (via view/RPC without identity) | read/insert/cancel own | all |
| `profiles` | none | read/update own (not `role`) | all |

---

## 7. Sprint Roadmap & Build Guardrails

**Methodology:** Agile. Each sprint runs Planning → Design → Development → Testing → Review. Each sprint delivers a working increment that is demonstrated and tested.
**Current build status (2026-12-21):** Sprint 1 is implemented and verified on `main`. Authentication, public bilingual room search, room details, and a seeded Semester I timetable are working; `test`, `typecheck`, `lint`, and `build` passed, and clean database setup, PDF comparison, and the Sprint 1 browser/Supabase smoke tests were confirmed passing. Capacity, facilities, and live room availability are intentionally unavailable until verified from a trusted source; Vercel deployment and shadcn/ui adoption are not yet verified. See [HANDOFF.md](./HANDOFF.md) for the implementation and verification snapshot.
**Progress markers:** `[x]` implemented in code/data; `[~]` partial or not fully verified; `[ ]` not started. Implementation does not imply production verification.
**Timeline:** Development Sprints in Weeks 11–12, then Testing & Deployment through Jan 2027.

### Sprint 1: Foundation, Access, Search — Implemented & verified
- `[~]` Next.js + Supabase foundation is in place and verified locally (`test`, `typecheck`, `lint`, `build`, clean DB setup); Vercel deployment and shadcn/ui adoption are not yet verified. A placeholder-only `.env.example` is supplied and setup instructions are up to date.
- `[x]` **1.0** Login, signup, logout, `profiles`, RLS policies, and route protection are implemented and smoke-tested against Supabase.
- `[x]` **2.0** Public bilingual room search, suggestions, room details, and a static timetable are implemented and smoke-tested. Capacity, facilities, and live status remain intentionally unavailable until verified.
- `[x]` Seed data covers the confirmed room directory and matching Semester I timetable entries from the supplied PDF; this is a fixed snapshot, not live timetable data.

### Sprint 2: Navigation — Deferred (awaiting floor-plan assets)
- `[ ]` **3.0** Interactive 2D SVG map (2 blocks, all floors) with `react-zoom-pan-pinch`.
- `[ ]` `ngraph.path` routing, landmark step-by-step directions, and estimated walking time.
- `[ ]` QR deep links (`/navigate?start=`) and optional `html5-qrcode` scanner.
- `[ ]` Timetable → room links (`3.5`).

### Sprint 3: Booking & Admin — In progress (ahead of Sprint 2)
- `[~]` **4.0** Availability by time slot (guest read-only on `/rooms/[code]` and `/api/bookings/availability`), make/cancel booking (`/bookings`), booking history (`/bookings/history`), Realtime refresh, and cancellation-only RLS + DB rules (`202612210001_bookings_rules_and_rls.sql`) are implemented on `sprint-3-bookings`; live Supabase smoke testing after applying the new migration is pending. Current rules: all rooms bookable for now, 08:00–22:00 operating hours, no slot length limit, at least 1-day lead time (`Asia/Kuala_Lumpur`), same rules for students and lecturers.
- `[ ]` **5.0** Room CRUD, floor layout/graph/QR management, room blocking and booking override, and utilization report. (`5.2` floor/graph/QR management remains deferred until floor-plan assets arrive.)

### Build Guardrails (agents must follow)
1. **Respect sprint boundaries.** Use the progress status above to determine the active sprint. Do not scaffold or build later-sprint features unless explicitly instructed. Update this status after each sprint review.
2. Use the canonical module numbering (`1.0`–`5.0`, `x.y`) in folder names, commit messages and PR titles where practical.
3. Do not add features outside the FDD (e.g., payments, push notifications, 3D maps, accessibility-specific routing) without approval.
4. Do not rename DFD data stores (`D1 Room`, `D2 Floor map`, `D3 Booking`) or modules.
5. Guest access to search/info/map/navigation must remain intact in every change.
6. When requirements are ambiguous, **ask**; do not guess.

---

## 8. AI Coding Agent Guidelines & Environment

### 8.1 Coding Standards
- **TypeScript strict** (`"strict": true`, `noUncheckedIndexedAccess`). No `any`; use `unknown` + narrowing or Zod parsing.
- Use generated DB types (`types/database.ts`). Domain types in `types/domain.ts`.
- ESLint + Prettier; fix lint errors before finishing a task.
- Prefer small, pure, testable functions for routing and booking logic (`lib/routing`, `lib/booking`). **Unit-test** pathfinding, direction generation, walking time and slot-conflict logic.
- Named exports for utilities; default exports only for Next.js pages/layouts.
- Handle errors explicitly. Never swallow Supabase errors; return typed results from Server Actions.
- No secrets in code. Never log tokens or personal data.
- Keep commits small and scoped to one module/sub-function.

### 8.2 Mobile-First UX Rules
- Design for ~360px width first. Users are walking while using the app.
- Touch targets ≥ 44×44px. Primary actions reachable by thumb (bottom sheets/drawers via shadcn).
- Map must support pinch-zoom/pan smoothly, with a clear floor switcher and "You are here" marker.
- Directions must be readable at a glance: short sentences with landmarks, a visible current step, and a total time.
- Show loading and empty states. Keep Core Web Vitals healthy (lazy-load heavy SVGs and the QR scanner).
- Accessible by default: semantic HTML, labels, sufficient contrast, keyboard support for desktop/admin.
- Provide a graceful fallback if camera/QR scanning is unavailable (native-camera deep links are the primary path).

### 8.3 Environment Placeholders
```bash
# .env.local  (never commit real values)
NEXT_PUBLIC_SUPABASE_URL=[TBD]
NEXT_PUBLIC_SUPABASE_ANON_KEY=[TBD]
SUPABASE_SERVICE_ROLE_KEY=[TBD]        # server-only, never expose to client
NEXT_PUBLIC_SITE_URL=[TBD]             # Vercel URL, used for QR deep links
```

```bash
# Local dev commands [TBD: confirm package manager and scripts]
[TBD] install      # e.g. pnpm install
[TBD] dev          # e.g. pnpm dev
[TBD] build        # e.g. pnpm build
[TBD] lint         # e.g. pnpm lint
[TBD] test         # e.g. pnpm test
[TBD] db:start     # e.g. supabase start
[TBD] db:reset     # e.g. supabase db reset (runs migrations + seed)
[TBD] db:types     # e.g. supabase gen types typescript --local > types/database.ts
```

### 8.4 Definition of Done (per task)
- Type-check, lint and tests pass.
- RLS policies exist and were verified for any new/changed table.
- Works on mobile viewport and for guest/user/admin roles as per §4.
- No out-of-sprint scope added.
