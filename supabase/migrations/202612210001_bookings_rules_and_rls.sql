-- Sprint 3 (4.0): Booking rules, bookable rooms default, cancellation-only RLS, and Realtime.

alter table public.rooms
  alter column is_bookable set default true;

update public.rooms
set is_bookable = true
where is_bookable = false;

drop policy if exists "Users insert own bookings" on public.bookings;
create policy "Users insert own bookings"
  on public.bookings for insert to authenticated
  with check (
    auth.uid() = user_id
    and status = 'confirmed'
  );

drop policy if exists "Users cancel own bookings" on public.bookings;
create policy "Users cancel own bookings"
  on public.bookings for update to authenticated
  using (
    auth.uid() = user_id
    and status = 'confirmed'
  )
  with check (
    auth.uid() = user_id
    and status = 'cancelled'
  );

create or replace function public.validate_booking_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_room record;
  v_min_date date;
begin
  if public.is_admin() then
    return new;
  end if;

  if new.status <> 'confirmed' then
    raise exception using
      errcode = '23514',
      message = 'New bookings must have confirmed status.';
  end if;

  if new.start_time < time '08:00' or new.end_time > time '22:00' then
    raise exception using
      errcode = '23514',
      message = 'Bookings must be within operating hours (08:00 to 22:00).';
  end if;

  if new.end_time <= new.start_time then
    raise exception using
      errcode = '23514',
      message = 'End time must be after start time.';
  end if;

  v_min_date := ((now() at time zone 'Asia/Kuala_Lumpur')::date + 1);
  if new.booking_date < v_min_date then
    raise exception using
      errcode = '23514',
      message = 'Bookings must be made at least 1 day in advance.';
  end if;

  select is_bookable, is_blocked
  into v_room
  from public.rooms
  where id = new.room_id;

  if not found then
    raise exception using
      errcode = '23503',
      message = 'Selected room was not found.';
  end if;

  if not v_room.is_bookable then
    raise exception using
      errcode = '23514',
      message = 'This room is not available for booking.';
  end if;

  if v_room.is_blocked then
    raise exception using
      errcode = '23514',
      message = 'This room is currently blocked from booking.';
  end if;

  return new;
end;
$$;

drop trigger if exists validate_booking_insert on public.bookings;
create trigger validate_booking_insert
  before insert on public.bookings
  for each row execute function public.validate_booking_insert();

create or replace function public.enforce_booking_cancellation_only()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.is_admin() then
    return new;
  end if;

  if old.user_id is distinct from auth.uid()
    or old.status <> 'confirmed'
    or new.status <> 'cancelled'
  then
    raise exception using
      errcode = '42501',
      message = 'Users may only cancel their own confirmed bookings.';
  end if;

  if new.id is distinct from old.id
    or new.room_id is distinct from old.room_id
    or new.user_id is distinct from old.user_id
    or new.booking_date is distinct from old.booking_date
    or new.start_time is distinct from old.start_time
    or new.end_time is distinct from old.end_time
    or new.purpose is distinct from old.purpose
    or new.created_at is distinct from old.created_at
  then
    raise exception using
      errcode = '42501',
      message = 'Only the booking status can be changed when cancelling.';
  end if;

  return new;
end;
$$;

drop trigger if exists enforce_booking_cancellation_only on public.bookings;
create trigger enforce_booking_cancellation_only
  before update on public.bookings
  for each row execute function public.enforce_booking_cancellation_only();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
    and not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'bookings'
    )
  then
    alter publication supabase_realtime add table public.bookings;
  end if;
end;
$$;
