begin;

-- Replace these planned SVG paths when the corresponding floor plans are supplied.
delete from public.floors
where block = 'TBD'
  and level = 0
  and name = 'TBD floor'
  and svg_path = '/maps/tbd-floor.svg'
  and not exists (
    select 1
    from public.rooms
    where rooms.floor_id = floors.id
  );

insert into public.floors (block, level, name, svg_path)
values
  ('Blok A', 0, 'Aras Bawah', '/maps/blok-a-aras-bawah.svg'),
  ('Blok A', 2, 'Aras Dua', '/maps/blok-a-aras-dua.svg'),
  ('Blok A', 3, 'Aras Tiga', '/maps/blok-a-aras-tiga.svg'),
  ('Blok B', 0, 'Aras Bawah', '/maps/blok-b-aras-bawah.svg'),
  ('Blok B', 2, 'Aras Dua', '/maps/blok-b-aras-dua.svg'),
  ('Blok B', 3, 'Aras Tiga', '/maps/blok-b-aras-tiga.svg')
on conflict (block, level) do update
set name = excluded.name,
    svg_path = excluded.svg_path;

with room_directory (
  code,
  name_ms,
  name_en,
  block,
  level,
  room_type
) as (
  values
    ('PEJABAT-DEKAN-A', 'Pejabat Dekan', 'Dean''s Office', 'Blok A', 0, 'Office'),
    ('BK1', 'Bilik Kuliah 1', 'Lecture Room 1', 'Blok A', 0, 'Lecture Room'),
    ('PEJABAT-DEKAN-2', 'Pejabat Dekan 2', 'Dean''s Office 2', 'Blok A', 0, 'Office'),
    ('THE-CUBES', 'The Cubes', 'The Cubes', 'Blok A', 0, 'Common Area / Discussion Space'),
    ('BILIK-TEKNIKAL-A', 'Bilik Teknikal', 'Technical Room', 'Blok A', 2, 'Facility'),
    ('MM1', 'Makmal Mikro 1 (MM1)', 'Micro Lab 1 (MM1)', 'Blok A', 2, 'Lab'),
    ('LAB-COMP-TECH', 'Makmal Penyelidikan Teknologi Komputer', 'Computer Technology Research Lab', 'Blok A', 2, 'Research Lab'),
    ('MM2', 'Makmal Mikro 2 (MM2)', 'Micro Lab 2 (MM2)', 'Blok A', 2, 'Lab'),
    ('LAB-ADVANCED', 'Makmal Lanjutan', 'Advanced Lab', 'Blok A', 2, 'Lab'),
    ('CCNA', 'Makmal CCNA', 'CCNA Lab', 'Blok A', 2, 'Lab'),
    ('PEKOM', 'Bilik PEKOM', 'PEKOM Room', 'Blok A', 2, 'Student Room'),
    ('PG-LOUNGE', 'Ruang Pelajar Ijazah Tinggi', 'Postgraduate Lounge', 'Blok A', 2, 'Lounge'),
    ('STAFF-LOUNGE', 'Ruang Staf', 'Staff Lounge', 'Blok A', 2, 'Lounge'),
    ('LINK-A-TO-B', 'Laluan ke Blok B', 'Link to Block B', 'Blok A', 2, 'Bridge / Landmark'),
    ('SURAU-P', 'Surau Perempuan', 'Female Prayer Room', 'Blok A', 2, 'Prayer Room'),
    ('BK2', 'Bilik Kuliah 2', 'Lecture Room 2', 'Blok A', 3, 'Lecture Room'),
    ('BMF', 'Bilik Mesyuarat Fakulti', 'Faculty Meeting Room', 'Blok A', 3, 'Meeting Room'),
    ('BS1', 'Bilik Seminar 1', 'Seminar Room 1', 'Blok A', 3, 'Seminar Room'),
    ('BS2', 'Bilik Seminar 2', 'Seminar Room 2', 'Blok A', 3, 'Seminar Room'),
    ('LAB-ROBOTIK', 'Makmal Robotik', 'Robotic Lab', 'Blok A', 3, 'Lab'),
    ('SURAU-L', 'Surau Lelaki', 'Male Prayer Room (Staff Use Only)', 'Blok A', 3, 'Prayer Room'),
    ('BILIK-TEKNIKAL-B', 'Bilik Teknikal', 'Technical Room', 'Blok B', 0, 'Facility'),
    ('AI4U', 'Makmal AI4U', 'AI4U Lab', 'Blok B', 0, 'Lab'),
    ('MM3', 'Makmal Mikro 3 (MM3)', 'Micro Lab 3 (MM3)', 'Blok B', 0, 'Lab'),
    ('MM4', 'Makmal Mikro 4 (MM4)', 'Micro Lab 4 (MM4)', 'Blok B', 0, 'Lab'),
    ('DK1', 'Dewan Kuliah 1', 'Lecture Hall 1', 'Blok B', 0, 'Lecture Hall'),
    ('DK2', 'Dewan Kuliah 2', 'Lecture Hall 2', 'Blok B', 0, 'Lecture Hall'),
    ('MM6', 'Makmal Mikro 6 (MM6)', 'Micro Lab 6 (MM6)', 'Blok B', 0, 'Lab'),
    ('BT1', 'Bilik Tutorial 1', 'Tutorial Room 1', 'Blok B', 0, 'Tutorial Room'),
    ('BT2', 'Bilik Tutorial 2', 'Tutorial Room 2', 'Blok B', 0, 'Tutorial Room'),
    ('BT3', 'Bilik Tutorial 3', 'Tutorial Room 3', 'Blok B', 0, 'Tutorial Room'),
    ('BT4', 'Bilik Tutorial 4', 'Tutorial Room 4', 'Blok B', 0, 'Tutorial Room'),
    ('BT5', 'Bilik Tutorial 5', 'Tutorial Room 5', 'Blok B', 0, 'Tutorial Room'),
    ('BT6', 'Bilik Tutorial 6', 'Tutorial Room 6', 'Blok B', 0, 'Tutorial Room'),
    ('LAB-CSN', 'Makmal Penyelidikan Sistem Komputer & Rangkaian', 'Computer Systems & Network Research Lab', 'Blok B', 2, 'Research Lab'),
    ('LAB-VLSI', 'Makmal Penyelidikan VLSI', 'VLSI Research Lab', 'Blok B', 2, 'Research Lab'),
    ('UG-LOUNGE', 'Ruang Pelajar Ijazah Dasar', 'Undergraduate Lounge', 'Blok B', 2, 'Lounge'),
    ('BS3', 'Bilik Seminar 3', 'Seminar Room 3', 'Blok B', 2, 'Seminar Room'),
    ('LAB-AI', 'Makmal Penyelidikan Kepintaran Buatan', 'Artificial Intelligence Research Lab', 'Blok B', 2, 'Research Lab'),
    ('LAB-HCI', 'Makmal Penyelidikan Interaksi Komputer Insani', 'Human Computer Interaction Research Lab', 'Blok B', 2, 'Research Lab'),
    ('LAB-MM', 'Makmal Penyelidikan Multimedia', 'Multimedia Research Lab', 'Blok B', 2, 'Research Lab'),
    ('LAB-IS', 'Makmal Penyelidikan Sistem Maklumat', 'Information System Research Lab', 'Blok B', 2, 'Research Lab'),
    ('STROUSTRUP-1', 'Makmal Stroustrup 1', 'Stroustrup Lab 1', 'Blok B', 3, 'Lab'),
    ('STROUSTRUP-2', 'Makmal Penyelidikan Stroustrup 2', 'Stroustrup Research Lab 2', 'Blok B', 3, 'Research Lab'),
    ('LINK-B-TO-A', 'Laluan ke Blok A', 'Link to Block A', 'Blok B', 3, 'Bridge / Landmark')
)
insert into public.rooms (
  code,
  name,
  name_ms,
  name_en,
  block,
  floor_id,
  room_type
)
select
  directory.code,
  directory.name_ms,
  directory.name_ms,
  directory.name_en,
  directory.block,
  floors.id,
  directory.room_type
from room_directory as directory
join public.floors
  on floors.block = directory.block
  and floors.level = directory.level
on conflict (code) do update
set name = excluded.name,
    name_ms = excluded.name_ms,
    name_en = excluded.name_en,
    block = excluded.block,
    floor_id = excluded.floor_id,
    room_type = excluded.room_type;

commit;
