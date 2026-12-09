create extension if not exists btree_gist;

create type public.user_role as enum ('student', 'lecturer', 'admin');
create type public.node_type as enum (
  'room_door',
  'corridor',
  'junction',
  'stairs',
  'lift',
  'entrance',
  'block_connector',
  'qr_checkpoint'
);
create type public.booking_status as enum ('confirmed', 'cancelled', 'admin_blocked');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role public.user_role not null default 'student',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', null));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create policy "Users can read own profile"
  on public.profiles for select
  using (id = auth.uid());

create policy "Users can update own profile"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));

create policy "Admins can manage profiles"
  on public.profiles for all
  using (public.is_admin())
  with check (public.is_admin());

create table public.floors (
  id uuid primary key default gen_random_uuid(),
  block text not null,
  level integer not null,
  name text,
  svg_path text not null,
  svg_width numeric,
  svg_height numeric,
  unique (block, level)
);

create table public.map_nodes (
  id uuid primary key default gen_random_uuid(),
  floor_id uuid not null references public.floors(id) on delete cascade,
  x numeric not null,
  y numeric not null,
  node_type public.node_type not null,
  landmark_label text
);

create table public.map_edges (
  id uuid primary key default gen_random_uuid(),
  from_node_id uuid not null references public.map_nodes(id) on delete cascade,
  to_node_id uuid not null references public.map_nodes(id) on delete cascade,
  distance numeric not null check (distance >= 0),
  is_bidirectional boolean not null default true,
  unique (from_node_id, to_node_id)
);

create table public.qr_checkpoints (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  node_id uuid not null references public.map_nodes(id) on delete cascade,
  label text
);

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text,
  block text not null,
  floor_id uuid not null references public.floors(id),
  room_type text not null,
  capacity integer,
  facilities text[] not null default '{}',
  is_bookable boolean not null default false,
  svg_element_id text,
  graph_node_id uuid references public.map_nodes(id),
  is_blocked boolean not null default false,
  block_reason text
);

create table public.timetables (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  course_code text not null,
  title text,
  day_of_week integer not null check (day_of_week between 1 and 7),
  start_time time not null,
  end_time time not null,
  lecturer text,
  semester text,
  check (end_time > start_time)
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id),
  user_id uuid references public.profiles(id),
  booking_date date not null,
  start_time time not null,
  end_time time not null,
  purpose text,
  status public.booking_status not null default 'confirmed',
  created_at timestamptz not null default now(),
  check (end_time > start_time),
  exclude using gist (
    room_id with =,
    booking_date with =,
    tsrange(booking_date + start_time, booking_date + end_time) with &&
  ) where (status <> 'cancelled')
);

alter table public.floors enable row level security;
alter table public.map_nodes enable row level security;
alter table public.map_edges enable row level security;
alter table public.qr_checkpoints enable row level security;
alter table public.rooms enable row level security;
alter table public.timetables enable row level security;
alter table public.bookings enable row level security;

create policy "Public read floors"
  on public.floors for select
  using (true);

create policy "Public read map nodes"
  on public.map_nodes for select
  using (true);

create policy "Public read map edges"
  on public.map_edges for select
  using (true);

create policy "Public read QR checkpoints"
  on public.qr_checkpoints for select
  using (true);

create policy "Public read rooms"
  on public.rooms for select
  using (true);

create policy "Public read timetables"
  on public.timetables for select
  using (true);

create policy "Users read own bookings"
  on public.bookings for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Users insert own bookings"
  on public.bookings for insert
  with check (auth.uid() = user_id);

create policy "Users cancel own bookings"
  on public.bookings for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Admins manage floors"
  on public.floors for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins manage map nodes"
  on public.map_nodes for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins manage map edges"
  on public.map_edges for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins manage QR checkpoints"
  on public.qr_checkpoints for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins manage rooms"
  on public.rooms for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins manage timetables"
  on public.timetables for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins manage bookings"
  on public.bookings for all
  using (public.is_admin())
  with check (public.is_admin());

create view public.booking_availability as
  select
    room_id,
    booking_date,
    start_time,
    end_time,
    status
  from public.bookings
  where status <> 'cancelled';

grant select on public.booking_availability to anon, authenticated;
