-- Sprint 3 (5.3): Atomic admin time-slot blocking with optional override of confirmed bookings.

create or replace function public.admin_block_room_slot(
  p_room_id uuid,
  p_booking_date date,
  p_start_time time,
  p_end_time time,
  p_reason text default null,
  p_force_override boolean default false
)
returns table (
  booking_id uuid,
  overridden_count integer
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_room_exists boolean;
  v_admin_block_conflicts integer := 0;
  v_confirmed_conflicts integer := 0;
  v_overridden_count integer := 0;
  v_booking_id uuid;
  v_target_range tsrange;
begin
  if not public.is_admin() then
    raise exception using
      errcode = '42501',
      message = 'Administrator privileges are required.';
  end if;

  if p_room_id is null then
    raise exception using
      errcode = '23502',
      message = 'A room must be selected.';
  end if;

  select exists (
    select 1
    from public.rooms
    where id = p_room_id
  ) into v_room_exists;

  if not v_room_exists then
    raise exception using
      errcode = '23503',
      message = 'Selected room was not found.';
  end if;

  if p_booking_date is null or p_start_time is null or p_end_time is null then
    raise exception using
      errcode = '23514',
      message = 'Date, start time, and end time are required.';
  end if;

  if p_end_time <= p_start_time then
    raise exception using
      errcode = '23514',
      message = 'End time must be after start time.';
  end if;

  if p_start_time < time '08:00' or p_end_time > time '22:00' then
    raise exception using
      errcode = '23514',
      message = 'Admin time blocks must be within operating hours (08:00 to 22:00).';
  end if;

  v_target_range := tsrange(
    p_booking_date + p_start_time,
    p_booking_date + p_end_time
  );

  -- Lock any overlapping active rows for this room and date to avoid race conditions.
  perform 1
  from public.bookings b
  where b.room_id = p_room_id
    and b.booking_date = p_booking_date
    and b.status <> 'cancelled'
    and tsrange(b.booking_date + b.start_time, b.booking_date + b.end_time) && v_target_range
  for update;

  select
    count(*) filter (where b.status = 'admin_blocked'),
    count(*) filter (where b.status = 'confirmed')
  into v_admin_block_conflicts, v_confirmed_conflicts
  from public.bookings b
  where b.room_id = p_room_id
    and b.booking_date = p_booking_date
    and b.status <> 'cancelled'
    and tsrange(b.booking_date + b.start_time, b.booking_date + b.end_time) && v_target_range;

  if v_admin_block_conflicts > 0 then
    raise exception using
      errcode = '23P01',
      message = 'This time range overlaps an existing admin block. Remove or cancel the existing block first.';
  end if;

  if v_confirmed_conflicts > 0 and not p_force_override then
    raise exception using
      errcode = '23P01',
      message = format(
        'This time range overlaps %s confirmed booking(s). Enable force override to cancel them and apply this block.',
        v_confirmed_conflicts
      );
  end if;

  if v_confirmed_conflicts > 0 and p_force_override then
    update public.bookings b
    set status = 'cancelled'
    where b.room_id = p_room_id
      and b.booking_date = p_booking_date
      and b.status = 'confirmed'
      and tsrange(b.booking_date + b.start_time, b.booking_date + b.end_time) && v_target_range;

    get diagnostics v_overridden_count = row_count;
  end if;

  insert into public.bookings (
    room_id,
    user_id,
    booking_date,
    start_time,
    end_time,
    purpose,
    status
  )
  values (
    p_room_id,
    null,
    p_booking_date,
    p_start_time,
    p_end_time,
    nullif(btrim(p_reason), ''),
    'admin_blocked'
  )
  returning id into v_booking_id;

  return query select v_booking_id, v_overridden_count;
end;
$$;

revoke all on function public.admin_block_room_slot(uuid, date, time, time, text, boolean) from public;
grant execute on function public.admin_block_room_slot(uuid, date, time, time, text, boolean) to authenticated;
