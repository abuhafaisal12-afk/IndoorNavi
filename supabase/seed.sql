-- Seed data is intentionally limited until block/floor identifiers and room-code
-- prefixes are confirmed by the System Analyst.
insert into public.floors (block, level, name, svg_path)
values ('TBD', 0, 'TBD floor', '/maps/tbd-floor.svg')
on conflict (block, level) do nothing;
