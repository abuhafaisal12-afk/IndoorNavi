alter table public.rooms
  add column if not exists name_ms text,
  add column if not exists name_en text;
